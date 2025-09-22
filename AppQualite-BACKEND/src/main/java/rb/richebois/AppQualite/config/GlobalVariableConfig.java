package rb.richebois.AppQualite.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import rb.richebois.AppQualite.entity.User;
import rb.richebois.AppQualite.security.CustomJwtAuthenticationToken;

/**
 * Variables de contexte partagées durant toute la requête.
 * MODIFIÉ pour supporter Keycloak
 */
@ConfigurationProperties(prefix = "app.path")
@Data
public class GlobalVariableConfig {

    /** Stocke l'utilisateur Spring Security authentifié. */
    private User userConnected;

    /**
     * NOUVELLE MÉTHODE : Récupère automatiquement l'utilisateur connecté depuis le contexte Keycloak
     */
    public User getCurrentUser() {
        try {
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

            if (authentication instanceof CustomJwtAuthenticationToken) {
                CustomJwtAuthenticationToken customToken = (CustomJwtAuthenticationToken) authentication;
                return customToken.getUser();
            }

            // Fallback sur userConnected si défini manuellement
            return userConnected;

        } catch (Exception e) {
            System.err.println("Erreur récupération utilisateur courant: " + e.getMessage());
            return userConnected;
        }
    }

    /**
     * NOUVELLE MÉTHODE : Récupère le username de l'utilisateur connecté
     */
    public String getCurrentUsername() {
        User user = getCurrentUser();
        if (user != null) {
            return user.getUsername();
        }

        try {
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            if (authentication != null && authentication.isAuthenticated()) {
                return authentication.getName();
            }
        } catch (Exception e) {
            System.err.println("Erreur récupération username: " + e.getMessage());
        }

        return "system";
    }

    /**
     * NOUVELLE MÉTHODE : Vérifie si un utilisateur est connecté
     */
    public boolean hasAuthenticatedUser() {
        return getCurrentUser() != null;
    }
}