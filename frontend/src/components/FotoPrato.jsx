import { useState } from 'react';

function FotoPrato({ src, nome }) {
  const [falhou, setFalhou] = useState(false);

  if (falhou) {
    return <div className="foto foto-vazia">{nome}</div>;
  }
  return <img className="foto" src={src} alt={nome} loading="lazy" onError={() => setFalhou(true)} />;
}

export default FotoPrato;
