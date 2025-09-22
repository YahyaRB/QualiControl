package rb.richebois.AppQualite.config;

import org.springframework.data.domain.AuditorAware;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import rb.richebois.AppQualite.security.CustomJwtAuthenticationToken;

import java.util.Optional;

public class SecurityAuditorAware implements AuditorAware<String> {

    private final GlobalVariableConfig globalVariableConfig;

    public SecurityAuditorAware(GlobalVariableConfig globalVariableConfig) {
        this.globalVariableConfig = globalVariableConfig;
    }

    @Override
    public Optional<String> getCurrentAuditor() {
        try {
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

            if (authentication == null || !authentication.isAuthenticated()) {
                return Optional.of("SYSTEM");
            }

            // Priorité 1 : Si c'est notre CustomJwtAuthenticationToken (Keycloak + base locale)
            if (authentication instanceof CustomJwtAuthenticationToken) {
                CustomJwtAuthenticationToken customToken = (CustomJwtAuthenticationToken) authentication;
                if (customToken.getUser() != null && customToken.getUser().getUsername() != null) {
                    return Optional.of(customToken.getUser().getUsername());
                }
            }

            // Priorité 2 : Si c'est un token JWT standard (Keycloak direct)
            if (authentication instanceof JwtAuthenticationToken) {
                String username = authentication.getName();
                if (username != null && !username.equals("anonymousUser")) {
                    return Optional.of(username);
                }
            }

            // Priorité 3 : Utiliser GlobalVariableConfig si défini
            if (globalVariableConfig != null) {
                String currentUsername = globalVariableConfig.getCurrentUsername();
                if (currentUsername != null && !currentUsername.equals("system")) {
                    return Optional.of(currentUsername);
                }
            }

            // Priorité 4 : Nom d'authentification générique
            String authName = authentication.getName();
            if (authName != null && !authName.equals("anonymousUser")) {
                return Optional.of(authName);
            }

            // Par défaut
            return Optional.of("SYSTEM");

        } catch (Exception e) {
            System.err.println("Erreur lors de la récupération de l'auditeur courant: " + e.getMessage());
            return Optional.of("SYSTEM");
        }
    }
}