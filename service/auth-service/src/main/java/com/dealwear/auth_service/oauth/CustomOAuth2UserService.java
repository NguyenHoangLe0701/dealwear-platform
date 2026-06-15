package com.dealwear.auth_service.oauth;

import com.dealwear.auth_service.entity.User;
import com.dealwear.auth_service.repository.UserRepository;
import com.dealwear.auth_service.security.CustomUserDetails;
import lombok.RequiredArgsConstructor;
import org.springframework.security.oauth2.client.userinfo.DefaultOAuth2UserService;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserRequest;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
@RequiredArgsConstructor
public class CustomOAuth2UserService extends DefaultOAuth2UserService {

    private final UserRepository userRepository;

    @Override
    public OAuth2User loadUser(OAuth2UserRequest userRequest) throws OAuth2AuthenticationException {
        OAuth2User oAuth2User = super.loadUser(userRequest);

        try {
            return processOAuth2User(userRequest, oAuth2User);
        } catch (OAuth2AuthenticationException ex) {
            throw ex;
        } catch (Exception ex) {
            String msg = ex.getMessage() != null ? ex.getMessage() : "Unknown authentication error";
            throw new OAuth2AuthenticationException(
                new org.springframework.security.oauth2.core.OAuth2Error("oauth2_error", msg, null), 
                ex
            );
        }
    }

    private OAuth2User processOAuth2User(OAuth2UserRequest userRequest, OAuth2User oAuth2User) {
        String registrationId = userRequest.getClientRegistration().getRegistrationId();
        String email = oAuth2User.getAttribute("email");
        String name = oAuth2User.getAttribute("name");
        String picture = null;

        if ("facebook".equalsIgnoreCase(registrationId)) {
            Object pictureObj = oAuth2User.getAttribute("picture");
            if (pictureObj instanceof java.util.Map) {
                java.util.Map<?, ?> pictureMap = (java.util.Map<?, ?>) pictureObj;
                if (pictureMap.containsKey("data")) {
                    java.util.Map<?, ?> dataMap = (java.util.Map<?, ?>) pictureMap.get("data");
                    picture = (String) dataMap.get("url");
                }
            }
        } else {
            picture = oAuth2User.getAttribute("picture");
        }

        if (email == null) {
            email = oAuth2User.getAttribute("id") + "@facebook.com"; // Fallback if email is missing
        }

        Optional<User> userOptional = userRepository.findByEmail(email);
        User user;
        if (userOptional.isPresent()) {
            user = userOptional.get();
            if ("SUSPENDED".equalsIgnoreCase(user.getStatus())) {
                org.springframework.security.oauth2.core.OAuth2Error oauthError = new org.springframework.security.oauth2.core.OAuth2Error(
                    "Tài khoản của bạn đã bị khóa. Vui lòng liên hệ quản trị viên."
                );
                throw new org.springframework.security.oauth2.core.OAuth2AuthenticationException(oauthError);
            }
            if ("DELETED".equalsIgnoreCase(user.getStatus())) {
                org.springframework.security.oauth2.core.OAuth2Error oauthError = new org.springframework.security.oauth2.core.OAuth2Error(
                    "Tài khoản không tồn tại hoặc đã bị xóa."
                );
                throw new org.springframework.security.oauth2.core.OAuth2AuthenticationException(oauthError);
            }
            // Cập nhật lại avatar nếu họ đăng nhập Google, NHƯNG KHÔNG ghi đè nếu họ đã tự upload ảnh (/api/) 
            // hoặc dán link bên ngoài (khác google/facebook)
            boolean isGoogleOrFacebookAvatar = user.getAvatarUrl() != null && 
                (user.getAvatarUrl().contains("googleusercontent.com") || user.getAvatarUrl().contains("facebook.com") || user.getAvatarUrl().contains("ui-avatars.com"));
            boolean hasNoAvatar = user.getAvatarUrl() == null || user.getAvatarUrl().isBlank();

            if (picture != null && (hasNoAvatar || isGoogleOrFacebookAvatar)) {
                user.setAvatarUrl(picture);
                user = userRepository.save(user);
            }
        } else {
            // Register new user
            user = new User();
            user.setEmail(email);
            user.setFullName(name);
            user.setAvatarUrl(picture);
            user.setRole("ROLE_AFFILIATE"); // Default role
            user.setStatus("ACTIVE"); // Auto-active for Google users
            user.setPassword(io.hypersistence.tsid.TSID.fast().toString()); // Dummy password for OAuth2
            user = userRepository.save(user);
        }

        return new CustomUserDetails(user, oAuth2User.getAttributes());
    }
}
