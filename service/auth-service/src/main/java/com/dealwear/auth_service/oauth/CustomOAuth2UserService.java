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
    private final org.springframework.security.crypto.password.PasswordEncoder passwordEncoder;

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
        String email = oAuth2User.getAttribute("email");
        if (email == null) {
            email = oAuth2User.getAttribute("id") + "@facebook.com"; // Fallback if email is missing
        }
        
        String picture = extractPicture(userRequest.getClientRegistration().getRegistrationId(), oAuth2User);
        Optional<User> userOptional = userRepository.findByEmail(email);
        User user;

        if (userOptional.isPresent()) {
            user = userOptional.get();
            validateUserStatus(user);
            user = updateAvatarIfNeeded(user, picture);
        } else {
            user = createNewOAuth2User(email, oAuth2User.getAttribute("name"), picture);
        }

        return new CustomUserDetails(user, oAuth2User.getAttributes());
    }

    private String extractPicture(String registrationId, OAuth2User oAuth2User) {
        if ("facebook".equalsIgnoreCase(registrationId)) {
            Object pictureObj = oAuth2User.getAttribute("picture");
            if (pictureObj instanceof java.util.Map) {
                java.util.Map<?, ?> pictureMap = (java.util.Map<?, ?>) pictureObj;
                if (pictureMap.containsKey("data")) {
                    java.util.Map<?, ?> dataMap = (java.util.Map<?, ?>) pictureMap.get("data");
                    return (String) dataMap.get("url");
                }
            }
            return null;
        }
        return oAuth2User.getAttribute("picture");
    }

    private void validateUserStatus(User user) {
        if ("SUSPENDED".equalsIgnoreCase(user.getStatus())) {
            throw new org.springframework.security.oauth2.core.OAuth2AuthenticationException(
                new org.springframework.security.oauth2.core.OAuth2Error("Tài khoản của bạn đã bị khóa. Vui lòng liên hệ quản trị viên.")
            );
        }
        if ("DELETED".equalsIgnoreCase(user.getStatus())) {
            throw new org.springframework.security.oauth2.core.OAuth2AuthenticationException(
                new org.springframework.security.oauth2.core.OAuth2Error("Tài khoản không tồn tại hoặc đã bị xóa.")
            );
        }
    }

    private User updateAvatarIfNeeded(User user, String picture) {
        if (picture == null) return user;
        
        boolean isGoogleOrFacebookAvatar = user.getAvatarUrl() != null && 
            (user.getAvatarUrl().contains("googleusercontent.com") || 
             user.getAvatarUrl().contains("facebook.com") || 
             user.getAvatarUrl().contains("ui-avatars.com"));
        boolean hasNoAvatar = user.getAvatarUrl() == null || user.getAvatarUrl().isBlank();

        if (hasNoAvatar || isGoogleOrFacebookAvatar) {
            user.setAvatarUrl(picture);
            return userRepository.save(user);
        }
        return user;
    }

    private User createNewOAuth2User(String email, String name, String picture) {
        User user = new User();
        user.setEmail(email);
        user.setFullName(name);
        user.setAvatarUrl(picture);
        user.setRole("ROLE_AFFILIATE"); // Default role
        user.setStatus("ACTIVE"); // Auto-active for Google users
        user.setPassword(passwordEncoder.encode(io.hypersistence.tsid.TSID.fast().toString())); // Băm mật khẩu giả cho OAuth2
        return userRepository.save(user);
    }
}
