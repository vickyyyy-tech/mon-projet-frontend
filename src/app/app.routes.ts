import { Routes } from '@angular/router';
import { Publications } from './pages/publications/publications';
import { DetailPublication } from './pages/detail-publication/detail-publication';
import { Login } from './pages/login/login';
import { AuthGuard } from './guards/auth-guard';
import { Register } from './pages/register/register';
import { Profil } from './pages/profil/profil';
import { Galerie } from './pages/galerie/galerie';
import { Contact } from './pages/contact/contact';
import { APropos } from './pages/a-propos/a-propos';
import { Partenaires } from './pages/partenaires/partenaires';
import { FaqDetail } from './pages/faq-detail/faq-detail';
import { FaqList } from './pages/faq-list/faq-list';
import { CarteMembre } from './pages/carte-membre/carte-membre';
import { Accueil } from './pages/accueil/accueil';
import { AdminUsers } from './pages/admin-users/admin-users';
import { AdminAdhesions } from './pages/admin-adhesions/admin-adhesions';
import { Adhesion } from './pages/adhesion/adhesion';
import { AdminGalerie } from './pages/admin-galerie/admin-galerie';
import { AdminPublications } from './pages/admin-publications/admin-publications';
import { AdminAPropos } from './pages/admin-a-propos/admin-a-propos';
import { AdminMessages } from './pages/admin-messages/admin-messages';
import { AdminPartenaires } from './pages/admin-partenaires/admin-partenaires';
import { AdminContacts } from './pages/admin-contacts/admin-contacts';
import { AdminTitres } from './pages/admin-titres/admin-titres';
import { AdminSpecialites } from './pages/admin-specialites/admin-specialites';
import { AdminTypesPublication } from './pages/admin-types-publication/admin-types-publication';
import { AdminStatuses } from './pages/admin-status/admin-status';
import { AdminPortees } from './pages/admin-portees/admin-portees';
export const routes: Routes = [
  { path: '', component: Accueil },
  { path: 'publications', component: Publications},
  { path: 'publication/:id', component: DetailPublication },
  { path: 'admin/adhesions', component: AdminAdhesions, canActivate: [AuthGuard] },
  { path: 'admin/publications', component: AdminPublications, canActivate: [AuthGuard] },
  { path: 'admin/partenaires', component: AdminPartenaires, canActivate: [AuthGuard] },
  { path: 'admin/contacts', component: AdminContacts, canActivate: [AuthGuard] },
  { path: 'admin/messages', component: AdminMessages, canActivate: [AuthGuard] },
  { path: 'admin/types-publication', component: AdminTypesPublication, canActivate: [AuthGuard] },
  { path: 'admin/titres', component: AdminTitres, canActivate: [AuthGuard] },
  { path: 'admin/status', component: AdminStatuses, canActivate: [AuthGuard] },
  { path:'admin/portees', component:AdminPortees , canActivate: [AuthGuard] },
  { path: 'admin/specialites', component: AdminSpecialites, canActivate: [AuthGuard] },
  { path: 'admin/a-propos', component: AdminAPropos, canActivate: [AuthGuard] },
  { path: 'admin/galerie', component: AdminGalerie, canActivate: [AuthGuard] },
  { path: 'admin/users', component: AdminUsers, canActivate: [AuthGuard] },
  { path: 'login', component: Login },
  { path: 'register', component: Register },
  { path: 'profil', component: Profil, canActivate: [AuthGuard] },
  { path: 'galerie', component: Galerie },
  { path: 'contact', component: Contact },
  { path: 'a-propos', component: APropos },
  { path: 'partenaires', component: Partenaires },
  {path: 'faq', component: FaqList, canActivate: [AuthGuard]},
  {path: 'faq/:id', component: FaqDetail, canActivate: [AuthGuard]},
  {path: 'carte-membre', component: CarteMembre, canActivate: [AuthGuard]},
  {path: 'adhesion', component: Adhesion }
];
