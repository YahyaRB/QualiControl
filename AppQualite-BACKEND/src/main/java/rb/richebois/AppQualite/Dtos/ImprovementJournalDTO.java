package rb.richebois.AppQualite.Dtos;

import lombok.Data;

@Data

public class ImprovementJournalDTO {
    private Long id;
    private Long actionNumber;
    private int year;
    private String source;
    private String detectionDate;
    private String description;
    private String cause;
    private String actions;
    private String actionType;
    private String responsible;
    private String plannedDate;
    private String startDate;
    private String endDate;
    private String effective;
    private String triggeredAction;
    private String riskChange;
    private String serviceLibelle;
}
