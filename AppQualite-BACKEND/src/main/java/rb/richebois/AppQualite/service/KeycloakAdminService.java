package rb.richebois.AppQualite.service;

import rb.richebois.AppQualite.entity.Role;
import rb.richebois.AppQualite.entity.User;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.client.HttpClientErrorException;

import javax.annotation.PostConstruct;
import java.util.*;

@Service
public class KeycloakAdminService {

    @Value("${keycloak.admin.server-url:http://192.168.77.21:8081}")
    private String keycloakServerUrl;

    @Value("${keycloak.admin.realm:RB-realm}")
    private String realm;

    @Value("${keycloak.admin.client-id:admin-cli}")
    private String adminClientId;

    @Value("${keycloak.admin.username:admin}")
    private String adminUsername;

    @Value("${keycloak.admin.password:admin}")
    private String adminPassword;

    private final RestTemplate restTemplate = new RestTemplate();
    private String cachedAccessToken;
    private long tokenExpirationTime;

    @PostConstruct
    public void init() {
        System.out.println("🔧 KeycloakAdminService initialisé pour synchronisation bidirectionnelle");
        System.out.println("🔧 Server URL: " + keycloakServerUrl);
        System.out.println("🔧 Realm: " + realm);
    }

    // ============ GESTION DE L'AUTHENTIFICATION ADMIN ============
    private String getAdminAccessToken() {
        try {
            if (cachedAccessToken != null && System.currentTimeMillis() < tokenExpirationTime) {
                return cachedAccessToken;
            }

            String tokenUrl = keycloakServerUrl + "/realms/master/protocol/openid-connect/token";
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_FORM_URLENCODED);

            String body = String.format(
                    "grant_type=password&client_id=%s&username=%s&password=%s",
                    adminClientId, adminUsername, adminPassword
            );

            HttpEntity<String> request = new HttpEntity<>(body, headers);
            ResponseEntity<Map> response = restTemplate.postForEntity(tokenUrl, request, Map.class);

            if (response.getStatusCode() == HttpStatus.OK && response.getBody() != null) {
                Map<String, Object> tokenData = response.getBody();
                cachedAccessToken = (String) tokenData.get("access_token");
                Integer expiresIn = (Integer) tokenData.get("expires_in");
                tokenExpirationTime = System.currentTimeMillis() + ((expiresIn - 30) * 1000L);
                return cachedAccessToken;
            }

            throw new RuntimeException("Échec récupération token admin");
        } catch (Exception e) {
            System.err.println("Erreur récupération token admin: " + e.getMessage());
            return null;
        }
    }

    private HttpHeaders createAuthHeaders() {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        String token = getAdminAccessToken();
        if (token != null) {
            headers.setBearerAuth(token);
        }
        return headers;
    }

    // ============ GESTION DES RÔLES ============

    public boolean createRoleInKeycloak(Role role) {
        try {
            String token = getAdminAccessToken();
            if (token == null) {
                return false;
            }

            String url = String.format("%s/admin/realms/%s/roles", keycloakServerUrl, realm);
            Map<String, Object> roleData = new HashMap<>();
            roleData.put("name", role.getName());

            HttpEntity<Map<String, Object>> request = new HttpEntity<>(roleData, createAuthHeaders());
            ResponseEntity<Void> response = restTemplate.postForEntity(url, request, Void.class);

            return response.getStatusCode().is2xxSuccessful();

        } catch (HttpClientErrorException e) {
            if (e.getStatusCode() == HttpStatus.CONFLICT) {
                return true; // Rôle existe déjà
            }
            System.err.println("Erreur création rôle: " + e.getMessage());
            return false;
        } catch (Exception e) {
            System.err.println("Erreur création rôle: " + e.getMessage());
            return false;
        }
    }

    public boolean deleteRoleFromKeycloak(String roleName) {
        try {
            String token = getAdminAccessToken();
            if (token == null) {
                return false;
            }

            String url = String.format("%s/admin/realms/%s/roles/%s", keycloakServerUrl, realm, roleName);
            HttpEntity<Void> request = new HttpEntity<>(createAuthHeaders());
            restTemplate.exchange(url, HttpMethod.DELETE, request, Void.class);
            return true;

        } catch (HttpClientErrorException e) {
            if (e.getStatusCode() == HttpStatus.NOT_FOUND) {
                return true; // Rôle n'existe pas
            }
            return false;
        } catch (Exception e) {
            return false;
        }
    }

    // ============ GESTION DES UTILISATEURS ============

    public Map<String, Object> findKeycloakUserByUsername(String username) {
        try {
            String token = getAdminAccessToken();
            if (token == null) return null;

            String url = String.format("%s/admin/realms/%s/users?username=%s&exact=true",
                    keycloakServerUrl, realm, username);
            HttpEntity<Void> request = new HttpEntity<>(createAuthHeaders());
            ResponseEntity<List> response = restTemplate.exchange(url, HttpMethod.GET, request, List.class);

            if (response.getBody() != null && !response.getBody().isEmpty()) {
                return (Map<String, Object>) response.getBody().get(0);
            }

            return null;
        } catch (Exception e) {
            return null;
        }
    }

    public boolean assignRoleToUserInKeycloak(String username, String roleName) {
        try {
            String token = getAdminAccessToken();
            if (token == null) {
                return false;
            }

            Map<String, Object> keycloakUser = findKeycloakUserByUsername(username);
            if (keycloakUser == null) {
                return false;
            }

            String userId = (String) keycloakUser.get("id");
            Map<String, Object> roleInfo = getKeycloakRoleInfo(roleName);
            if (roleInfo == null) {
                return false;
            }

            String url = String.format("%s/admin/realms/%s/users/%s/role-mappings/realm",
                    keycloakServerUrl, realm, userId);

            List<Map<String, Object>> roles = Arrays.asList(roleInfo);
            HttpEntity<List<Map<String, Object>>> request = new HttpEntity<>(roles, createAuthHeaders());
            ResponseEntity<Void> response = restTemplate.postForEntity(url, request, Void.class);

            return response.getStatusCode().is2xxSuccessful();

        } catch (HttpClientErrorException e) {
            if (e.getStatusCode() == HttpStatus.CONFLICT) {
                return true; // Rôle déjà assigné
            }
            return false;
        } catch (Exception e) {
            return false;
        }
    }

    public boolean removeRoleFromUserInKeycloak(String username, String roleName) {
        try {
            String token = getAdminAccessToken();
            if (token == null) {
                return false;
            }

            Map<String, Object> keycloakUser = findKeycloakUserByUsername(username);
            if (keycloakUser == null) {
                return false;
            }

            String userId = (String) keycloakUser.get("id");
            Map<String, Object> roleInfo = getKeycloakRoleInfo(roleName);
            if (roleInfo == null) {
                return false;
            }

            String url = String.format("%s/admin/realms/%s/users/%s/role-mappings/realm",
                    keycloakServerUrl, realm, userId);

            List<Map<String, Object>> roles = Arrays.asList(roleInfo);
            HttpEntity<List<Map<String, Object>>> request = new HttpEntity<>(roles, createAuthHeaders());
            restTemplate.exchange(url, HttpMethod.DELETE, request, Void.class);
            return true;

        } catch (HttpClientErrorException e) {
            if (e.getStatusCode() == HttpStatus.NOT_FOUND) {
                return true; // Rôle n'était pas assigné
            }
            return false;
        } catch (Exception e) {
            return false;
        }
    }

    private Map<String, Object> getKeycloakRoleInfo(String roleName) {
        try {
            String url = String.format("%s/admin/realms/%s/roles/%s", keycloakServerUrl, realm, roleName);
            HttpEntity<Void> request = new HttpEntity<>(createAuthHeaders());
            ResponseEntity<Map> response = restTemplate.exchange(url, HttpMethod.GET, request, Map.class);
            return response.getBody();
        } catch (Exception e) {
            return null;
        }
    }

    // ============ ACTIVATION/DÉSACTIVATION UTILISATEUR ============

    public boolean enableUserInKeycloak(String username) {
        return updateUserStatus(username, true);
    }

    public boolean disableUserInKeycloak(String username) {
        return updateUserStatus(username, false);
    }

    private boolean updateUserStatus(String username, boolean enabled) {
        try {
            Map<String, Object> keycloakUser = findKeycloakUserByUsername(username);
            if (keycloakUser == null) return false;

            String userId = (String) keycloakUser.get("id");
            String url = String.format("%s/admin/realms/%s/users/%s", keycloakServerUrl, realm, userId);

            Map<String, Object> userData = new HashMap<>();
            userData.put("enabled", enabled);

            HttpEntity<Map<String, Object>> request = new HttpEntity<>(userData, createAuthHeaders());
            restTemplate.exchange(url, HttpMethod.PUT, request, Void.class);
            return true;

        } catch (Exception e) {
            return false;
        }
    }

    public boolean isUserEnabledInKeycloak(String username) {
        try {
            Map<String, Object> keycloakUser = findKeycloakUserByUsername(username);
            if (keycloakUser == null) {
                return false;
            }
            Object enabled = keycloakUser.get("enabled");
            return enabled != null && (Boolean) enabled;
        } catch (Exception e) {
            return false;
        }
    }

    // ============ MÉTHODES UTILITAIRES ============

    public boolean testKeycloakConnection() {
        try {
            String token = getAdminAccessToken();
            return token != null && !token.isEmpty();
        } catch (Exception e) {
            System.err.println("Test connexion Keycloak échoué: " + e.getMessage());
            return false;
        }
    }

    public boolean syncUserRolesWithKeycloak(User user) {
        try {
            System.out.println("🔄 Synchronisation rôles utilisateur: " + user.getUsername());

            if (user.getRoles() == null || user.getRoles().isEmpty()) {
                System.out.println("ℹ️ Aucun rôle à synchroniser pour: " + user.getUsername());
                return true;
            }

            boolean overallSuccess = true;
            for (Role role : user.getRoles()) {
                boolean roleCreated = createRoleInKeycloak(role);
                boolean assigned = assignRoleToUserInKeycloak(user.getUsername(), role.getName());
                if (!roleCreated || !assigned) {
                    overallSuccess = false;
                }
            }

            return overallSuccess;
        } catch (Exception e) {
            System.err.println("Erreur synchronisation rôles: " + e.getMessage());
            return false;
        }
    }
}