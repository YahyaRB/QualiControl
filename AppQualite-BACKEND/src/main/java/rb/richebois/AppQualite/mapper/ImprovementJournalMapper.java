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

        // Gestion sécurisée de la conversion source (String -> Enum)
        if (dto.getSource() != null && !dto.getSource().trim().isEmpty()) {
            try {
                journal.setSource(NonConformitySource.valueOf(dto.getSource().trim()));
            } catch (IllegalArgumentException e) {
                System.err.println("⚠️ Valeur source invalide : " + dto.getSource());
                journal.setSource(null);
            }
        }

        // Gestion sécurisée des dates
        if (dto.getDetectionDate() != null && !dto.getDetectionDate().trim().isEmpty()) {
            try {
                journal.setDetectionDate(LocalDate.parse(dto.getDetectionDate()));
            } catch (Exception e) {
                System.err.println("⚠️ Date de détection invalide : " + dto.getDetectionDate());
            }
        }

        journal.setDescription(dto.getDescription());
        journal.setCause(dto.getCause());
        journal.setActions(dto.getActions());

        // Gestion sécurisée de actionType
        if (dto.getActionType() != null && !dto.getActionType().trim().isEmpty()) {
            try {
                journal.setActionType(ActionType.valueOf(dto.getActionType().trim()));
            } catch (IllegalArgumentException e) {
                System.err.println("⚠️ Type d'action invalide : " + dto.getActionType());
                journal.setActionType(null);
            }
        }

        journal.setResponsible(dto.getResponsible());

        // Correction : plannedDate doit utiliser dto.getPlannedDate() et non dto.getDetectionDate()
        if (dto.getPlannedDate() != null && !dto.getPlannedDate().trim().isEmpty()) {
            try {
                journal.setPlannedDate(LocalDate.parse(dto.getPlannedDate()));
            } catch (Exception e) {
                System.err.println("⚠️ Date planifiée invalide : " + dto.getPlannedDate());
            }
        }

        if (dto.getStartDate() != null && !dto.getStartDate().trim().isEmpty()) {
            try {
                journal.setStartDate(LocalDate.parse(dto.getStartDate()));
            } catch (Exception e) {
                System.err.println("⚠️ Date de début invalide : " + dto.getStartDate());
            }
        }

        if (dto.getEndDate() != null && !dto.getEndDate().trim().isEmpty()) {
            try {
                journal.setEndDate(LocalDate.parse(dto.getEndDate()));
            } catch (Exception e) {
                System.err.println("⚠️ Date de fin invalide : " + dto.getEndDate());
            }
        }

        journal.setEffective(dto.getEffective());
        journal.setTriggeredAction(dto.getTriggeredAction());
        journal.setRiskChange(dto.getRiskChange());
        journal.setService(service);

        return journal;
    }
}
