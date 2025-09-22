package rb.richebois.AppQualite.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import lombok.*;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import javax.persistence.*;
import javax.validation.constraints.*;
import java.time.LocalDateTime;
import java.util.*;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Entity
@Getter
@Setter
@EntityListeners(AuditingEntityListener.class)
@Table(
		name = "Utilisateur",
		uniqueConstraints = {
				@UniqueConstraint(name = "UK_utilisateur_username", columnNames = {"username"}),
				@UniqueConstraint(name = "UK_utilisateur_email", columnNames = {"email"}),
				@UniqueConstraint(name = "UK_utilisateur_matricule", columnNames = {"matricule"}),
				@UniqueConstraint(name = "UK_utilisateur_keycloak_id", columnNames = {"keycloak_id"})
		}
)
public class User extends Auditable {
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@NotBlank
	@Size(max = 20)
	private String username;

	@NotBlank
	@Size(max = 50)
	@Email
	private String email;

	@NotBlank
	@Size(max = 20)
	private String nom;

	@NotBlank
	@Size(max = 20)
	private String prenom;

	@NotBlank
	@Size(max = 10)
	private String session;

	@Size(max = 100)
	private String matricule;

	// NOUVEAU : Champs Keycloak
	@Column(name = "keycloak_id", unique = true)
	private String keycloakId;

	@Column(name = "keycloak_enabled")
	private Boolean keycloakEnabled = true;

	// MODIFIÉ : dernière connexion
	private LocalDateTime dernierConnex;

	// NOUVEAU : statut actif/inactif
	private Boolean statut = true;

	@ManyToMany(fetch = FetchType.EAGER)
	@JoinTable(
			name = "user_roles",
			joinColumns = @JoinColumn(name = "user_id"),
			inverseJoinColumns = @JoinColumn(name = "role_id"))
	private Set<Role> roles = new HashSet<>();

	@ManyToOne()
	@JoinColumn(name = "id_service")
	private Service service;

	// NOUVEAU : Constructeur pour création depuis Keycloak
	public User(String username, String email, String nom, String prenom,
				String keycloakId, LocalDateTime dernierConnex, Boolean statut) {
		this.username = username;
		this.email = email;
		this.nom = nom;
		this.prenom = prenom;
		this.keycloakId = keycloakId;
		this.dernierConnex = dernierConnex;
		this.statut = statut;
		this.session = "Actif"; // Par défaut
		this.keycloakEnabled = true;
	}

	@Override
	public boolean equals(Object o) {
		if (this == o) return true;
		if (!(o instanceof User)) return false;
		User user = (User) o;
		return Objects.equals(id, user.id) &&
				Objects.equals(username, user.username);
	}

	@Override
	public int hashCode() {
		// NEVER include collections in hashCode - causes infinite recursion
		return Objects.hash(id, username);
	}

	@Override
	public String toString() {
		return "User{" +
				"id=" + id +
				", username='" + username + '\'' +
				", nom='" + nom + '\'' +
				", prenom='" + prenom + '\'' +
				", email='" + email + '\'' +
				", statut=" + statut +
				'}';
	}
}