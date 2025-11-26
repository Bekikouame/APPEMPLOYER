export interface User {
  id: string;
  email: string;
  nom: string;
  prenom: string;
  role: 'manager' | 'employee';
  date_naissance?: string;  //  AJOUTÉ
  telephone?: string;
  poste?: string;
  client?: Client;
  actif: boolean;
  created_at: string;
}

export interface Client {
  id: string;
  nom_entreprise: string;
  siret?: string;
  adresse?: string;
  telephone?: string;
  email?: string;
  actif: boolean;
  created_at: string;
}

export interface Employee extends User {
  date_naissance: string;  // AJOUTÉ (requis pour Employee)
  client_id?: string;
  
}

export interface Document {
  id: string;
  titre: string;
  type: 'bulletin_paie' | 'contrat' | 'attestation' | 'autre';
  fichier_url: string;
  fichier_nom: string;
  description?: string;
  est_lu: boolean;
  date_lecture?: string;
  employee_id: string;
  uploaded_by: string;
  date_upload: string;
}

export interface Message {
  id: string;
  sender_id: string;
  sujet: string;
  contenu: string;
  type: 'individuel' | 'groupe';
  date_envoi: string;
  est_lu?: boolean;
  date_lecture?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  access_token: string;
  user: User;
}

export interface Stats {
  total: number;
  actifs: number;
  inactifs: number;
}