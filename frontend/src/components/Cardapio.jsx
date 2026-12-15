import { useState } from 'react';
import { pratos } from '../data/pratos.js';
import FotoPrato from './FotoPrato.jsx';

function Cardapio({ aoPedir, aoHorarioDePico }) {
  const [mesa, setMesa] = useState(1);

  return (
    <section>
      <h2>Cardápio</h2>
      <div className="barra">
        <label htmlFor="mesa">Mesa:</label>
        <select id="mesa" value={mesa} onChange={(e) => setMesa(Number(e.target.value))}>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
        <button className="botao pico" onClick={aoHorarioDePico}>
          Horário de pico (10 pedidos)
        </button>
      </div>

      <div className="cardapio">
        {pratos.map((prato) => (
          <div className="prato" key={prato.nome}>
            <FotoPrato src={prato.foto} nome={prato.nome} />
            <div className="info">
              <h3>{prato.nome}</h3>
              <div className="preco">R$ {prato.preco},00</div>
              <button className="botao" onClick={() => aoPedir(prato, mesa)}>
                Pedir
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default Cardapio;
