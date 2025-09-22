package rb.richebois.AppQualite.entity;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.*;
import rb.richebois.AppQualite.enums.ActionType;
import rb.richebois.AppQualite.enums.NonConformitySource;

import javax.persistence.*;
import java.time.LocalDate;

@Entity
@Getter  @Setter
@AllArgsConstructor
@NoArgsConstructor
public class ImprovementJournal{
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long actionNumber;

    private int year;

    @ManyToOne
    @JoinColumn(name = "service_id")
    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    private Service service;

    @Enumerated(EnumType.STRING)
    private NonConformitySource source;

    private LocalDate detectionDate;

    @Column(length = 1000)
    private String description;

    @Column(length = 1000)
    private String cause;

    @Column(length = 1000)
    private String actions;

    @Enumerated(EnumType.STRING)
    private ActionType actionType;

    private String responsible;

    @Column(length = 255)
    private LocalDate plannedDate;

    @Column(length = 255)
    private LocalDate startDate;

    @Column(length = 255)
    private LocalDate endDate;

    @Column(length = 255)
    private String effective;

    @Column(length = 1000)
    private String triggeredAction;

    @Column(length = 1000)
    private String riskChange;
}
