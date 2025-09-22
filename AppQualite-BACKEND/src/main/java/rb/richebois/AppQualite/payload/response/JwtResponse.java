package rb.richebois.AppQualite.payload.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;
import rb.richebois.AppQualite.entity.Service;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class JwtResponse {
  private String token;
  private String type = "Bearer";
  private Long id;
  private String username;
  private String email;
  private String nom;
  private String prenom;
  private Service service;
  private String session;
  private List<String> roles;
  private String refreshToken;

  public JwtResponse(String accessToken, Long id, String username, String email,String nom,String prenom,Service service,String session, List<String> roles) {
    this.token = accessToken;
    this.id = id;
    this.username = username;
    this.email = email;
    this.nom=nom;
    this.prenom=prenom;
    this.service=service;
    this.session=session;
    this.roles = roles;
  }





}
