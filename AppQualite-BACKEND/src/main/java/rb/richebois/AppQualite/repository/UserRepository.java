package rb.richebois.AppQualite.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import rb.richebois.AppQualite.entity.Role;
import rb.richebois.AppQualite.entity.User;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

  // ============ CORRECTION PRINCIPALE POUR LazyInitializationException ============

  /**
   * ✅ FIX PRINCIPAL : Récupère utilisateur avec roles en EAGER loading
   * Utilise JOIN FETCH pour éviter LazyInitializationException
   */
  @Query("SELECT DISTINCT u FROM User u LEFT JOIN FETCH u.roles WHERE u.username = :username")
  Optional<User> findByUsernameWithRoles(@Param("username") String username);

  /**
   * ✅ ALTERNATIVE : Récupère utilisateur avec service et roles
   */
  @Query("SELECT DISTINCT u FROM User u LEFT JOIN FETCH u.roles LEFT JOIN FETCH u.service WHERE u.username = :username")
  Optional<User> findByUsernameWithAllRelations(@Param("username") String username);

  // ============ REQUÊTES EXISTANTES ============

  Optional<User> findByUsername(String username);
  Optional<User> findByEmail(String email);
  Optional<User> findByNomAndPrenom(String nom, String prenom);
  @Query("SELECT u FROM User u WHERE u.nom = :nom AND u.prenom = :prenom")
  Optional<User> findFirstByNomAndPrenom(@Param("nom") String nom, @Param("prenom") String prenom);

  /**
   * ✅ NOUVELLE : Support pour Keycloak ID
   */
  Optional<User> findByKeycloakId(String keycloakId);

  // Vérifications d'existence
  boolean existsByUsername(String username);
  boolean existsByEmail(String email);
  boolean existsByMatricule(String matricule);
  boolean existsByKeycloakId(String keycloakId);

  // Vérifications avec exclusion d'ID
  boolean existsByUsernameAndIdNot(String username, Long id);
  boolean existsByEmailAndIdNot(String email, Long id);
  boolean existsByMatriculeAndIdNot(String matricule, Long id);
  boolean existsByNomAndPrenom(String nom, String prenom);
  boolean existsByNomAndPrenomAndIdNot(String nom, String prenom, Long id);

  // Recherche par statut
  List<User> findByStatutTrue();
  List<User> findByStatutFalse();

  /**
   * ✅ CORRECTION : Recherche par roles avec EAGER loading
   */
  @Query("SELECT DISTINCT u FROM User u LEFT JOIN FETCH u.roles r WHERE r IN :roles")
  List<User> findAllByRolesIn(@Param("roles") List<Role> roles);

  /**
   * ✅ NOUVELLE : Récupère tous les utilisateurs avec leurs roles
   */
  @Query("SELECT DISTINCT u FROM User u LEFT JOIN FETCH u.roles")
  List<User> findAllWithRoles();

  /**
   * ✅ NOUVELLE : Recherche par session
   */
  List<User> findBySession(String session);

  /**
   * ✅ NOUVELLE : Utilisateurs Keycloak actifs
   */
  List<User> findByKeycloakEnabledTrueAndStatutTrue();
}