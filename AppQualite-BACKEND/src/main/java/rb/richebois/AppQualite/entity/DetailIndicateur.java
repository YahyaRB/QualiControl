package rb.richebois.AppQualite.entity;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import javax.persistence.*;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Entity
@Table(
        name = "DetailIndicateur",
        uniqueConstraints = @UniqueConstraint(
                name = "UK_detail_indicateur_unicite",
                columnNames = {"annee", "mois", "id_indicateur"}
        )
)
public class DetailIndicateur extends Auditable {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name = "annee", nullable = false)
    private int annee;
    @Column(name = "mois",  nullable = false)
    private int mois;
    @Column(name = "valeur", nullable = false)
    private float valeur;
    @Column(name = "donnees_calcule")
    private String donneesCalcule;
    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "id_indicateur", nullable = false)
    private Indicateur indicateur;
}
