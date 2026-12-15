// Fotos do Unsplash. Para trocar, é só mudar o endereço (ou colocar uma imagem
// em frontend/public/img/ e usar foto: '/img/nome.jpg').
const parametros = '?auto=format&fit=crop&w=600&q=70';
const unsplash = (id) => `https://images.unsplash.com/${id}${parametros}`;

export const pratos = [
  { nome: 'Pizza Margherita', preco: 42, foto: unsplash('photo-1565299624946-b28f40a0ae38') },
  { nome: 'Hambúrguer da Casa', preco: 34, foto: unsplash('photo-1568901346375-23c9450c58cd') },
  { nome: 'Espaguete à Bolonhesa', preco: 38, foto: unsplash('photo-1621996346565-e3dbc646d9a9') },
  { nome: 'Salada Caprese', preco: 26, foto: unsplash('photo-1512621776951-a57141f2eefd') },
  { nome: 'Feijoada Completa', preco: 45, foto: unsplash('photo-1547592180-85f173990554') },
  { nome: 'Pudim de Leite', preco: 14, foto: unsplash('photo-1488477181946-6428a0291777') },
];
