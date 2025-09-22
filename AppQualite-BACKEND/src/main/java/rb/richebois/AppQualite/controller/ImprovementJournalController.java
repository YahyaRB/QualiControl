package rb.richebois.AppQualite.controller;

import lombok.AllArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import rb.richebois.AppQualite.Dtos.ImprovementJournalDTO;
import rb.richebois.AppQualite.entity.ImprovementJournal;
import rb.richebois.AppQualite.entity.Service;
import rb.richebois.AppQualite.enums.ActionType;
import rb.richebois.AppQualite.enums.NonConformitySource;
import rb.richebois.AppQualite.mapper.ImprovementJournalMapper;
import rb.richebois.AppQualite.repository.ImprovementJournalRepository;
import rb.richebois.AppQualite.repository.ServiceRepository;
import rb.richebois.AppQualite.service.ImprovementJournalService;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/journals")
@AllArgsConstructor
public class ImprovementJournalController {
    private final ImprovementJournalRepository improvementJournalRepository;
    private ImprovementJournalService journalService;
    private ServiceRepository serviceRepository;
@GetMapping(value = "/last-action-number/{serviceLibelle}", produces = "application/json")
public ResponseEntity<Long> getLastActionNumber(@PathVariable String serviceLibelle) {
    Long lastNumber = journalService.getLastActionNumberByService(serviceLibelle);
    return ResponseEntity.ok(lastNumber);
}
//    @PostMapping("/add-journal/{libelle}")
//    public ResponseEntity<ImprovementJournal> createJournal(
//            @PathVariable("libelle") String libelle,
//            @RequestBody ImprovementJournal journal) {
//        ImprovementJournal createdJournal = journalService.createJournal(libelle, journal);
//        return ResponseEntity.status(HttpStatus.CREATED).body(createdJournal);
//    }
@PostMapping("/add-journal/{libelle}")
public ResponseEntity<ImprovementJournalDTO> createJournal(
        @PathVariable("libelle") String libelle,
        @RequestBody ImprovementJournalDTO journalDTO) {
    Service service = serviceRepository.findByLibelleIgnoreCase(libelle);
    if (service == null) {
        throw new IllegalArgumentException("Service not found");
    }
    ImprovementJournal journalEntity = ImprovementJournalMapper.toEntity(journalDTO, service);
    journalEntity.setService(service);
    ImprovementJournal createdJournal = journalService.createJournal(libelle, journalEntity);

    ImprovementJournalDTO createdJournalDTO = ImprovementJournalMapper.toDTO(createdJournal);

    return ResponseEntity.status(HttpStatus.CREATED).body(createdJournalDTO);
}

    @GetMapping("/all")
    public ResponseEntity<List<ImprovementJournalDTO>> getAllJournals() {
        List<ImprovementJournal> journals = journalService.findAll();
        List<ImprovementJournalDTO> dtos = journals.stream()
                .map(ImprovementJournalMapper::toDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(dtos);
    }
    @GetMapping("/allNonConformitySource")
    public ResponseEntity<NonConformitySource[]> getNonConformitySources() {
     return ResponseEntity.ok(NonConformitySource.values());
    }
    @GetMapping("/allActionTypes")
    public ResponseEntity<ActionType[]> getActionTypes() {
        return ResponseEntity.ok(ActionType.values());
    }
    @GetMapping("/allServices")
    public List<Service> getServices() {
    return serviceRepository.findAll();
    }
    @DeleteMapping("/delete-journal/{id}")
    public void deleteJournal(@PathVariable("id") Long id) {
        System.out.println("Appel reçu pour suppression du journal ID : " + id);
        journalService.deleteJournal(id);
    }
    @PutMapping("/update/{id}")
    public ImprovementJournalDTO updateJournal(@PathVariable("id") Long id, @RequestBody ImprovementJournalDTO journalDTO) {
        Service service = serviceRepository.findByLibelleIgnoreCase(journalDTO.getServiceLibelle());
        if (service == null) {
            throw new IllegalArgumentException("Service not found");
        }
        ImprovementJournal improvementJournal = ImprovementJournalMapper.toEntity(journalDTO, service);
        improvementJournal.setService(service);
        ImprovementJournal improvementJournalUpdate = journalService.updateJournal(id, improvementJournal);
        return ImprovementJournalMapper.toDTO(improvementJournalUpdate);
    }
//    @DeleteMapping("/deleteAll")
//  public void deleteAllJournal(){
//        System.out.println("Suppression de tous les journals");
//    improvementJournalRepository.deleteAll();
//  }
@DeleteMapping("/deleteAll")
public ResponseEntity<String> deleteAllJournal() {
    System.out.println("Suppression de tous les journaux via requête native");
    improvementJournalRepository.deleteAllJournalsNative();
    return ResponseEntity.ok("Tous les journaux ont été supprimés.");
}
    @GetMapping("/journals-byAnne-byService/{annee}/{service}")
    public ResponseEntity<List<ImprovementJournalDTO>> getImprovementByAnneeAndService(@PathVariable("annee") int annee,@PathVariable("service") String serviceLibelle) {
        List<ImprovementJournal> journalByAnneeAndService = journalService.getJournalByAnneeAndService(annee, serviceLibelle);
        List<ImprovementJournalDTO> dtos = journalByAnneeAndService.stream()
                .map(ImprovementJournalMapper::toDTO)
                .collect(Collectors.toList());
     return ResponseEntity.ok(dtos);
    }
    @GetMapping("/journals-between/{year1}/{year2}")
    public ResponseEntity<List<ImprovementJournalDTO>> getImprovementBetweenYears(@PathVariable("year1") int startYear,@PathVariable("year2") int endYear) {
        List<ImprovementJournal>  journals = improvementJournalRepository.findByYearBetween(startYear, endYear);
        List<ImprovementJournalDTO> journalDTOS = journals.stream()
                .map(ImprovementJournalMapper::toDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(journalDTOS);
    }
    @GetMapping("/journals-between-dates/{dateS}/{dateE}")
    public ResponseEntity<List<ImprovementJournalDTO>> getImprovementBetweenDates(
            @PathVariable("dateS") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @PathVariable("dateE") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
    List<ImprovementJournal> journals = improvementJournalRepository.findImprovementJournalByDetectionDateBetween(startDate, endDate);
    List<ImprovementJournalDTO> journalDTOS = journals.stream()
            .map(ImprovementJournalMapper::toDTO)
            .collect(Collectors.toList());
    return ResponseEntity.ok(journalDTOS);
    }
}
