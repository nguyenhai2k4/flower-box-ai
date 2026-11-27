import React, { useState } from 'react';
import { HeroCoverflow } from '../components/home/HeroCoverflow';
import { BrandTrustSection } from '../components/home/BrandTrustSection';
import { ServicesStackSection } from '../components/home/ServicesStackSection';
import { KineticGallerySection } from '../components/home/KineticGallerySection';
import { AiFloristStudio } from '../components/home/AiFloristStudio';
import { JournalEventsSection } from '../components/home/JournalEventsSection';
import { ContractFormSection } from '../components/home/ContractFormSection';

export const HomePage: React.FC = () => {
  const [aiRequest, setAiRequest] = useState<{ prompt: string; seq: number } | null>(null);

  const handleSendFlowerToAi = (flowerName: string) => {
    setAiRequest((prev) => ({
      prompt: `Thiết kế cho mình một bó hoa lấy ${flowerName} làm chủ đạo, phong cách Hàn Quốc tinh tế`,
      seq: (prev?.seq ?? 0) + 1,
    }));
  };

  return (
    <main>
      <HeroCoverflow />
      <BrandTrustSection />
      <ServicesStackSection />
      <KineticGallerySection onSendFlowerToAi={handleSendFlowerToAi} />
      <AiFloristStudio externalRequest={aiRequest} />
      <JournalEventsSection />
      <ContractFormSection />
    </main>
  );
};
