import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { HttpHeaders } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private apiUrl = 'http://localhost:8000/api';

  constructor(private http: HttpClient) { }

  getPublications(): Observable<any> {
    return this.http.get(`${this.apiUrl}/publications`);
  }
  getpublication(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/publications/${id}`);
  }
  login(email: string, password: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/login`, { email, password });
  }
  getspecialites(): Observable<any> {
    return this.http.get(`${this.apiUrl}/specialites`);
  }
  register(userData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/register`, userData);
  }
  getUserInfo(): Observable<any> {
    return this.http.get(`${this.apiUrl}/user/info`);
  }
  getUserData():Observable<any>{
    return this.http.get(`${this.apiUrl}/user/update`)
  }
  updateUser(userData: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/user/update`, userData);
  }
  updatePassword(passwordData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/password/update`, passwordData);
  }
  getGalerie():Observable<any>{
    return this.http.get(`${this.apiUrl}/galery`);
  }
  getContactInfo(): Observable<any> {
    return this.http.get(`${this.apiUrl}/contact`);
  }
  sendContactMessage(messageData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/contacter_nous`, messageData);
  }
  getPresentation(): Observable<any> {
    return this.http.get(`${this.apiUrl}/a_propos`);
  }
  getMission(): Observable<any> {
    return this.http.get(`${this.apiUrl}/a_propos/missions/get`);
  }
  getVision(): Observable<any> {
    return this.http.get(`${this.apiUrl}/a_propos/vision/get`);
  }
  getQuiSommesNous(): Observable<any> {
    return this.http.get(`${this.apiUrl}/a_propos/qui_sommes_nous/get`);
  }
  getComposition(): Observable<any> {
    return this.http.get(`${this.apiUrl}/a_propos/composition/get`);
  }
  getAdhesion(): Observable<any> {
    return this.http.get(`${this.apiUrl}/a_propos/adhesion/get`);
  }
  getPartenaire(): Observable<any> {
    return this.http.get(`${this.apiUrl}/partenaires`);
  }
  getQuestions(): Observable<any> {
    return this.http.get(`${this.apiUrl}/question`);
  }
  getQuestion(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/question/${id}`);
  }
  createQuestion(questionData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/question`, questionData);
  }
  updateQuestion(id: number, contenu: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/question/${id}`, { contenu});
  }
  deleteQuestion(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/question/${id}`);
  }
  createReponse(data: { contenu: string; question_id?: number; reponse_id?: number }): Observable<any> {
    return this.http.post(`${this.apiUrl}/reponse`, data);
  }
  getReponses(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/reponses/${id}`);
  }
  deleteReponse(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/reponse/${id}`);
  }
  getCarte(): Observable<any> {
    return this.http.get(`${this.apiUrl}/carte`);
  }
  createCarte(): Observable<any> {
    return this.http.post(`${this.apiUrl}/carte`, {});
  }
  deleteCarte(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/carte/${id}`);
  }
  getRecentPublications(): Observable<any> {
  return this.http.get(`${this.apiUrl}/publications/recente_public/get`);
  }
  sendAdhesion(formData: FormData): Observable<any> {
  return this.http.post(`${this.apiUrl}/send/demande`, formData);
  }
  // Admin - Utilisateurs
getAllUsers(): Observable<any> {
  return this.http.get(`${this.apiUrl}/users/list`);
}
banishUser(userId: number): Observable<any> {
  return this.http.post(`${this.apiUrl}/user_bannish/${userId}`, {});
}
activateUser(userId: number): Observable<any> {
  return this.http.post(`${this.apiUrl}/user_actif/${userId}`, {});
}
deactivateUser(userId: number): Observable<any> {
  return this.http.post(`${this.apiUrl}/user_unactif/${userId}`, {});
}
giveRole(userId: number, roleId: number): Observable<any> {
  return this.http.post(`${this.apiUrl}/user/give/role/${userId}`, { role_id: roleId });
}
giveTitre(userId: number, titreId: number): Observable<any> {
  return this.http.post(`${this.apiUrl}/user/give/titre/${userId}`, { titre_id: titreId });
}
getRoles(): Observable<any> {
  return this.http.get(`${this.apiUrl}/role`);
}
getTitres(): Observable<any> {
  return this.http.get(`${this.apiUrl}/titres`);
}
// Adhésions
getAdhesions(): Observable<any> {
  return this.http.get(`${this.apiUrl}/adhesion/list`);
}
acceptAdhesion(id: number): Observable<any> {
  return this.http.post(`${this.apiUrl}/adhesion/accept/${id}`, {});
}
rejectAdhesion(id: number): Observable<any> {
  return this.http.post(`${this.apiUrl}/adhesion/reject/${id}`, {});
}
// Administration – Publications
getAllPublications(): Observable<any> {
  return this.http.get(`${this.apiUrl}/all_publications`);
}
getPublicationTypes(): Observable<any> {
  return this.http.get(`${this.apiUrl}/types/publications`);
}
getStatuses(): Observable<any> {
  return this.http.get(`${this.apiUrl}/status`);
}
getPortees(): Observable<any> {
  return this.http.get(`${this.apiUrl}/portee`);
}
createPublication(formData: FormData): Observable<any> {
  return this.http.post(`${this.apiUrl}/publications`, formData);
}
updatePublication(id: number, formData: FormData): Observable<any> {
  return this.http.post(`${this.apiUrl}/publications/${id}`, formData);
}
deletePublication(id: number): Observable<any> {
  return this.http.delete(`${this.apiUrl}/publications/${id}`);
}
// Admin - Galerie
getGalerieAdmin(): Observable<any> {
  return this.http.get(`${this.apiUrl}/galery`);
}
uploadGalerie(files: File[]): Observable<any> {
  const formData = new FormData();
  files.forEach(file => formData.append('fichiers[]', file));
  return this.http.post(`${this.apiUrl}/galery`, formData);
}
deleteGalerie(id: number): Observable<any> {
  return this.http.delete(`${this.apiUrl}/galery/${id}`);
}
// Administration – Articles "À propos"
getAllAPropos(): Observable<any> {
  return this.http.get(`${this.apiUrl}/a_propos`);
}
getAProposTypes(): Observable<any> {
  return this.http.get(`${this.apiUrl}/types/a_propos`);
}
createAPropos(formData: FormData): Observable<any> {
  return this.http.post(`${this.apiUrl}/a_propos`, formData);
}
updateAPropos(id: number, formData: FormData): Observable<any> {
  return this.http.post(`${this.apiUrl}/a_propos/${id}`, formData);
}
deleteAPropos(id: number): Observable<any> {
  return this.http.delete(`${this.apiUrl}/a_propos/${id}`);
}
getAllAProposAdmin(): Observable<any> {
  return this.http.get(`${this.apiUrl}/admin/a-propos`);
}
// Administration – Messages reçus
getMessages(): Observable<any> {
  return this.http.get(`${this.apiUrl}/contacter_nous`);
}
getMessage(id: number): Observable<any> {
  return this.http.get(`${this.apiUrl}/contacter_nous/${id}`);
}
deleteMessage(id: number): Observable<any> {
  return this.http.delete(`${this.apiUrl}/contacter_nous/${id}`);
}
// Administration – Partenaires
getAllPartenaires(): Observable<any> {
  return this.http.get(`${this.apiUrl}/partenaires`);
}
createPartenaire(formData: FormData): Observable<any> {
  return this.http.post(`${this.apiUrl}/partenaires`, formData);
}
updatePartenaire(id: number, formData: FormData): Observable<any> {
  return this.http.post(`${this.apiUrl}/partenaires/${id}`, formData);
}
deletePartenaire(id: number): Observable<any> {
  return this.http.delete(`${this.apiUrl}/partenaires/${id}`);
}
// Administration – Contacts (footer)
getContacts(): Observable<any> {
  return this.http.get(`${this.apiUrl}/contact`);
}
createContact(data: any): Observable<any> {
  return this.http.post(`${this.apiUrl}/contact`, data);
}
updateContact(id: number, data: any): Observable<any> {
  return this.http.post(`${this.apiUrl}/contact/${id}`, data);
}
deleteContact(id: number): Observable<any> {
  return this.http.delete(`${this.apiUrl}/contact/${id}`);
}
// Administration - titre
getAllTitres(): Observable<any> {
  return this.http.get(`${this.apiUrl}/titres`);
}
createTitre(data: any): Observable<any> {
  return this.http.post(`${this.apiUrl}/titres`, data);
}
updateTitre(id: number, data: any): Observable<any> {
  return this.http.post(`${this.apiUrl}/titres/${id}`, data);
}
deleteTitre(id: number): Observable<any> {
  return this.http.delete(`${this.apiUrl}/titres/${id}`);
}
// Administration - specialité
getAllSpecialites(): Observable<any> {
  return this.http.get(`${this.apiUrl}/specialites`);
}
createSpecialite(data: any): Observable<any> {
  return this.http.post(`${this.apiUrl}/specialites`, data);
}
updateSpecialite(id: number, data: any): Observable<any> {
  return this.http.post(`${this.apiUrl}/specialites/${id}`, data);
}
deleteSpecialite(id: number): Observable<any> {
  return this.http.delete(`${this.apiUrl}/specialites/${id}`);
}
// Administration – Types de publication
getAllTypesPublication(): Observable<any> {
  return this.http.get(`${this.apiUrl}/types/publications`);
}
createTypePublication(data: any): Observable<any> {
  return this.http.post(`${this.apiUrl}/types/publications`, data);
}
updateTypePublication(id: number, data: any): Observable<any> {
  return this.http.post(`${this.apiUrl}/types/publications/${id}`, data);
}
deleteTypePublication(id: number): Observable<any> {
  return this.http.delete(`${this.apiUrl}/types/publications/${id}`);
}
// Administration – Status
getAllStatuses(): Observable<any> {
  return this.http.get(`${this.apiUrl}/status`);
}
// Administration - Portees
getAllPortees(): Observable<any> {
  return this.http.get(`${this.apiUrl}/portee`);
}
}
