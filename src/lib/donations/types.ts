export interface ConfirmedDonation {
  id: string;
  n: number;
  amount: number;
  recurring: boolean;
  project: string;
  name: string | null;
  date: string;
}