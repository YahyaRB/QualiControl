package rb.richebois.AppQualite.service;

import rb.richebois.AppQualite.entity.ImprovementJournal;

import java.time.LocalDate;
import java.util.List;

public interface ImprovementJournalService {
    Long getLastActionNumberByService(String serviceLibelle);
    ImprovementJournal createJournal(String serviceLibelle, ImprovementJournal journal);
    List<ImprovementJournal> findAll();
    void deleteJournal(Long id);
    ImprovementJournal updateJournal(Long id, ImprovementJournal journal);
    List<ImprovementJournal> getJournalByAnneeAndService(int annee, String serviceLibelle);
    List<ImprovementJournal> getJournalsBtweenYears(int startYear, int endYear);
    List<ImprovementJournal> getJournalsBetweenDates(LocalDate startDate, LocalDate endDate);
}
