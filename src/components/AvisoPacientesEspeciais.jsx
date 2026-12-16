export default function AvisoPacientesEspeciais({grupo}){
  if(!["Adulto","Idoso","Gestante"].includes(grupo))return null;
  return <section className="warn" aria-label="Pacientes especiais e imunossuprimidos">
    <b>Pacientes especiais e imunossuprimidos</b>
    <p>Não aplicar vacina viva sem avaliação médica. Os esquemas podem ser diferentes: consulte os <a href="https://sbim.org.br/calendarios-de-vacinacao" target="_blank" rel="noopener noreferrer">calendários SBIm de pacientes especiais</a>.</p>
    <p>Herpes-zóster recombinante: a partir de 18 anos em imunocomprometidos ou pessoas com risco aumentado, 2 doses (0 e 2 meses); a 2ª pode ser aplicada entre 2 e 6 meses ou, em imunocomprometidos, entre 1 e 2 meses. Atraso além de 6 meses: CONFERIR. Na gestação, a bula recomenda evitar o uso por precaução.</p>
    <p>HPV em imunossuprimidos de 9 a 45 anos: 3 doses (0, 2 e 6 meses). A vacina HPV é contraindicada durante a gestação.</p>
  </section>;
}
