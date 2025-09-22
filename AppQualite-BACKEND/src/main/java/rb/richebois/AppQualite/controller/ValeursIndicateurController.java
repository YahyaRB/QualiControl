package rb.richebois.AppQualite.controller;

import lombok.AllArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import rb.richebois.AppQualite.Dtos.ValeurIndicateurRequest;
import rb.richebois.AppQualite.entity.DetailIndicateur;
import rb.richebois.AppQualite.entity.Indicateur;
import rb.richebois.AppQualite.entity.Service;
import rb.richebois.AppQualite.entity.ValeursIndicateur;
import rb.richebois.AppQualite.repository.DetailIndicateurRepository;
import rb.richebois.AppQualite.service.IndicateurService;
import rb.richebois.AppQualite.service.ServService;
import rb.richebois.AppQualite.service.ValeursIndicateurService;

import java.util.List;

@CrossOrigin(origins = "*", maxAge = 3600)
@AllArgsConstructor
@RestController
@RequestMapping("/api/valeursIndicateur")
public class ValeursIndicateurController {
    private ValeursIndicateurService valeursIndicateurService;
    private ServService servService;
    private DetailIndicateurRepository detailIndicateurRepository;

    /*    @PreAuthorize("hasAnyAuthority('admin')")*/
    @PostMapping("/add")
    public ValeursIndicateur AddIndicateurr(@RequestBody ValeursIndicateur indicateur){

        return  valeursIndicateurService.save(indicateur);
    }
    @GetMapping("/getAll")
    public List<ValeursIndicateur> getAllIndicateurs(){


        return valeursIndicateurService.findAll();
    }

    @GetMapping("/searchById/{id}")
    /*  @PreAuthorize("hasAnyAuthority('admin')")*/
    public ResponseEntity<ValeursIndicateur> getValeursIndicateurById(@PathVariable int id) {
        if (id <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "ID invalide");
        }
        ValeursIndicateur valeur = valeursIndicateurService.findById(id);
        return ResponseEntity.ok(valeur);
    }


    /*    @PreAuthorize("hasAnyAuthority('admin')")*/
    @PutMapping("/update/{id}")
    public ValeursIndicateur updateValeursIndicateur(@PathVariable("id") int id,@RequestBody ValeursIndicateur indicateur){
System.out.println(indicateur);
        return  valeursIndicateurService.update(indicateur,id);
    }

    /*    @PreAuthorize("hasAnyAuthority('admin')")*/
    @DeleteMapping("/delete/{id}")
    /*  @PreAuthorize("hasAnyAuthority('admin')")*/
    public void deleteIndicateur(@PathVariable("id") int id){
        valeursIndicateurService.delete(id);

    }

    @GetMapping("/existsByAnneeAndIndicateur")
    public ResponseEntity<Boolean> existsByAnneeAndIndicateur(
            @RequestParam int annee,
            @RequestParam Long indicateurId) {
        boolean exists = valeursIndicateurService.existsByAnneeAndIndicateurId(annee, indicateurId);
        return ResponseEntity.ok(exists);
    }

    @GetMapping("/moyenne/{idIndicateur}/{annee}")
    public ResponseEntity<Double> getMoyenne(@PathVariable Long idIndicateur, @PathVariable int annee) {
        List<DetailIndicateur> valeurs = detailIndicateurRepository.findByIndicateurIdAndAnnee(idIndicateur, annee);

        Double moyenne = valeurs.stream()
                .mapToDouble(DetailIndicateur::getValeur)
                .average()
                .orElse(0.0);
        return ResponseEntity.ok(moyenne);
    }

    @PostMapping("/by-annee-indicateurs")
    public ResponseEntity<List<ValeursIndicateur>> getValeursByAnneeAndIndicateurs(@RequestBody ValeurIndicateurRequest req) {
        List<ValeursIndicateur> result = valeursIndicateurService.getByAnneeAndIndicateurs(req.getAnnee(), req.getIds());
        return ResponseEntity.ok(result);
    }


}
