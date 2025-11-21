export type ChecklistItem = {
  id: string;
  numero: string;
  qtd: string;
  item: string;
  estado: 'SA' | 'CA';
  motivo: string;
  imagem?: string; // base64 string
  [key: string]: any; // Allows for dynamic columns
};

export type Column = {
  id: string;
  label: string;
}

export type Checklist = {
  id: string;
  name: string;
  title: string;
  date: string;
  militaryPassing: string;
  militaryReceiving: string;
  items: ChecklistItem[];
  columns: Column[];
  userId?: string;
};
