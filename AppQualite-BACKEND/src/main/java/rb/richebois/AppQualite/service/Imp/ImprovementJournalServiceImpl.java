package rb.richebois.AppQualite.service.Imp;

import lombok.AllArgsConstructor;
import org.springframework.stereotype.Service;
import rb.richebois.AppQualite.entity.ImprovementJournal;
import rb.richebois.AppQualite.repository.ImprovementJournalRepository;
import rb.richebois.AppQualite.repository.ServiceRepository;
import rb.richebois.AppQualite.service.ImprovementJournalService;

import java.time.LocalDate;
import java.util.List;

@Service
@AllArgsConstructor
public class ImprovementJournalServiceImpl implements ImprovementJournalService {
    private ImprovementJournalRepository improvementJournalRepository;
    private ServiceRepository serviceRepository;
    @Override
    public Long getLastActionNumberByService(String serviceLibelle) {
        Long lastActionNumber = improvementJournalRepository.lastActionNumberByService(serviceLibelle);
        return lastActionNumber != null ? lastActionNumber : 0L;
    }

    @Override
    public ImprovementJournal createJournal(String serviceLibelle, ImprovementJournal journal) {
        Long lastNumber = getLastActionNumberByService(serviceLibelle);
        System.out.println("ActionType reçu : " + journal.getActionType());
        int newActionNumber = lastNumber.intValue() + 1;
        journal.setService(serviceRepository.findByLibelleIgnoreCase(serviceLibelle));
        journal.setActionNumber((long) newActionNumber);
        return improvementJournalRepository.save(journal);
    }
    @Override
    public List<ImprovementJournal> findAll() {
        return improvementJournalRepository.findAll();
    }

    @Override
    public void deleteJournal(Long id) {
        improvementJournalRepository.deleteById(id);
    }

    @Override
    public ImprovementJournal updateJournal(Long id, ImprovementJournal commingJournal) {
        ImprovementJournal journal = improvementJournalRepository.findById(id).orElseThrow(
                () -> new IllegalArgumentException("ImprovementJournal not found")
        );

        journal.setDescription(commingJournal.getDescription());
        journal.setActions(commingJournal.getActions());
        journal.setActionType(commingJournal.getActionType());
        journal.setCause(commingJournal.getCause());
        journal.setEffective(commingJournal.getEffective());
        journal.setResponsible(commingJournal.getResponsible());
        journal.setSource(commingJournal.getSource());
        journal.setYear(commingJournal.getYear());
        journal.setDetectionDate(commingJournal.getDetectionDate());
        journal.setEndDate(commingJournal.getEndDate());
        journal.setPlannedDate(commingJournal.getPlannedDate());
        journal.setStartDate(commingJournal.getStartDate());
        journal.setRiskChange(commingJournal.getRiskChange());
        journal.setTriggeredAction(commingJournal.getTriggeredAction());
//        journal.setService(commingJournal.getService());
//        ImprovementJournal updatedJournal = improvementJournalRepository.save(journal);
        ImprovementJournal updatedJournal = createJournal(commingJournal.getService().getLibelle(),journal);
        return updatedJournal;
    }

    @Override
    public List<ImprovementJournal> getJournalByAnneeAndService(int annee, String serviceLibelle) {
        return improvementJournalRepository.findImprovementByYearAndService(annee, serviceLibelle);
    }

    @Override
    public List<ImprovementJournal> getJournalsBtweenYears(int startYear, int endYear) {
        return improvementJournalRepository.findByYearBetween(startYear, endYear);
    }

    @Override
    public List<ImprovementJournal> getJournalsBetweenDates(LocalDate startDate, LocalDate endDate) {
        return improvementJournalRepository.findImprovementJournalByDetectionDateBetween(startDate, endDate);
    }
}
