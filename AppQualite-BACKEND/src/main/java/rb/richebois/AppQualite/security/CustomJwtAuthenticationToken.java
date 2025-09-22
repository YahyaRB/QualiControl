package rb.richebois.AppQualite.security;

import rb.richebois.AppQualite.entity.User;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;

import java.util.Collection;
import java.util.HashSet;
import java.util.Set;

/**
 * Token d'authentification personnalisé qui contient les informations de l'utilisateur local
 */
public class CustomJwtAuthenticationToken extends JwtAuthenticationToken {
    private final User user;

    public CustomJwtAuthenticationToken(Jwt jwt, User user, Collection<? extends GrantedAuthority> authorities) {
        super(jwt, authorities);
        this.user = user;
    }

    // Constructeur principal
    public CustomJwtAuthenticationToken(Jwt jwt, Collection<GrantedAuthority> authorities, String username, User user) {
        super(jwt, authorities, username);
        this.user = user;
    }

    public User getUser() {
        return user;
    }

    @Override
    public Collection<GrantedAuthority> getAuthorities() {
        if (user != null && user.getRoles() != null) {
            // Créer les authorities basées sur les rôles en base de données
            Set<GrantedAuthority> authorities = new HashSet<>();

            // Ajouter les rôles du JWT (Keycloak) - authorities déjà passées au constructeur
            authorities.addAll(super.getAuthorities());

            // Ajouter les rôles de la base de données (éviter les doublons)
            user.getRoles().forEach(role -> {
                String roleAuthority = "ROLE_" + role.getName().toUpperCase();
                authorities.add(new SimpleGrantedAuthority(roleAuthority));
                // Ajouter aussi sans préfixe ROLE_ pour compatibilité
                authorities.add(new SimpleGrantedAuthority(role.getName().toUpperCase()));
            });

            return authorities;
        }
        return super.getAuthorities();
    }

    @Override
    public String getName() {
        return user != null ? user.getUsername() : super.getName();
    }
}