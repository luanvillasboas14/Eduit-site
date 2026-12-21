import React from 'react';

interface CampaignBannerProps {
  onOpenConsultant: () => void;
}

/** Banner principal da home: campanha de matrícula (descontos de até 25%). Clique abre o consultor. */
export const CampaignBanner: React.FC<CampaignBannerProps> = ({ onOpenConsultant }) => (
  <section className="bg-[#030b23]" aria-label="Campanha de matrícula">
    {/* O texto do banner está na imagem; o título fica para leitores de tela e buscadores. */}
    <h1 className="sr-only">
      Graduação e pós-graduação EAD com descontos de até 25% e primeiro pagamento para fevereiro
    </h1>
    <button
      type="button"
      onClick={onOpenConsultant}
      className="block w-full cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-yellow-400"
    >
      <img
        src="/campanha/banner-25-desconto-1920.webp"
        srcSet="/campanha/banner-25-desconto-828.webp 828w, /campanha/banner-25-desconto-1920.webp 1920w"
        sizes="100vw"
        width={1920}
        height={607}
        decoding="async"
        fetchPriority="high"
        alt="Descontos de até 25% em graduação e pós-graduação. Garanta sua vaga com desconto especial e deixe o primeiro pagamento para fevereiro!"
        className="block w-full h-auto"
      />
    </button>
  </section>
);
