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
        } catch (Exception ex) {
            throw new OAuth2AuthenticationException(ex.getMessage());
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
            // Update avatar if they log in again
            if (picture != null) {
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
