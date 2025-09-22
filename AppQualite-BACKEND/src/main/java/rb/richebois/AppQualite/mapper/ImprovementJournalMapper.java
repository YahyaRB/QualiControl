package rb.richebois.AppQualite.mapper;

import rb.richebois.AppQualite.Dtos.ImprovementJournalDTO;
import rb.richebois.AppQualite.entity.ImprovementJournal;
import rb.richebois.AppQualite.entity.Service;
import rb.richebois.AppQualite.enums.ActionType;
import rb.richebois.AppQualite.enums.NonConformitySource;

import java.time.LocalDate;

public class ImprovementJournalMapper {
    public static ImprovementJournalDTO toDTO(ImprovementJournal journal) {
        ImprovementJournalDTO dto = new ImprovementJournalDTO();
        dto.setId(journal.getId());
        dto.setActionNumber(journal.getActionNumber());
        dto.setYear(journal.getYear());
//        dto.setSource(journal.getSource().name());
        dto.setSource(journal.getSource() != null ? journal.getSource().name() : null);

//        dto.setDetectionDate(journal.getDetectionDate().toString());
        dto.setDetectionDate(journal.getDetectionDate() != null ? journal.getDetectionDate().toString() : null);
        dto.setDescription(journal.getDescription());
        dto.setCause(journal.getCause());
        dto.setActions(journal.getActions());
        dto.setActionType(journal.getActionType() != null ? journal.getActionType().name() : null);
        dto.setResponsible(journal.getResponsible());
        dto.setPlannedDate(journal.getPlannedDate() != null ? journal.getPlannedDate().toString() : null);
        dto.setStartDate(journal.getStartDate() != null ? journal.getStartDate().toString() : null);
        dto.setEndDate(journal.getEndDate() != null ? journal.getEndDate().toString() : null);
        dto.setEffective(journal.getEffective());
        dto.setTriggeredAction(journal.getTriggeredAction());
        dto.setRiskChange(journal.getRiskChange());

        if (journal.getService() != null) {
            dto.setServiceLibelle(journal.getService().getLibelle());
        }

        return dto;
    }

    public static ImprovementJournal toEntity(ImprovementJournalDTO dto, Service service) {
        ImprovementJournal journal = new ImprovementJournal();
        journal.setId(dto.getId());
        journal.setActionNumber(dto.getActionNumber());
        journal.setYear(dto.getYear());
        journal.setSource(NonConformitySource.valueOf(dto.getSource()));
        journal.setDetectionDate(LocalDate.parse(dto.getDetectionDate()));
        journal.setDescription(dto.getDescription());
        journal.setCause(dto.getCause());
        journal.setActions(dto.getActions());
        journal.setActionType(ActionType.valueOf(dto.getActionType()));
        journal.setResponsible(dto.getResponsible());
        journal.setPlannedDate(LocalDate.parse(dto.getDetectionDate()));
        journal.setStartDate(LocalDate.parse(dto.getStartDate()));
        journal.setEndDate(LocalDate.parse(dto.getEndDate()));
        journal.setEffective(dto.getEffective());
        journal.setTriggeredAction(dto.getTriggeredAction());
        journal.setRiskChange(dto.getRiskChange());
        journal.setService(service);
        return journal;
    }
}
