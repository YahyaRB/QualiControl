package rb.richebois.AppQualite.entity;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import rb.richebois.AppQualite.entity.Auditable;
import javax.persistence.*;
import javax.validation.constraints.NotBlank;
import javax.validation.constraints.Size;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Entity
@Table(
        name = "indicateurs",
        uniqueConstraints = @UniqueConstraint(
                name = "uk_indic_service_libelle",
                columnNames = { "id_service", "libelle" }
        )
)
public class Indicateur extends Auditable {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String libelle;
    private int axe;
    private String type_calcul;
    private String periodicite;
    private String formule_calcul;
    private String responsable_calcul;
    private String objectif;
    private String valeurCible;
    @ManyToOne
    @JoinColumn(name = "id_service")
    private Service service;
}
