package rb.richebois.AppQualite.entity;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import javax.persistence.*;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Entity
@Table(name = "valeurs_indicateur",
        uniqueConstraints = {
                @UniqueConstraint(columnNames = {"annee", "id_indicateur"})
        })
public class ValeursIndicateur {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private Float Moyenne;
    private int annee;
    @ManyToOne
    @JoinColumn(name = "id_indicateur")
    private Indicateur indicateur;
}
