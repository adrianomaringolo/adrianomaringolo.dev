import { AudienceSection } from '@/components/audience-section'
import { ContactSection } from '@/components/contact-section'
import { FaqSection } from '@/components/faq-section'
import { Footer } from '@/components/footer'
import { Header } from '@/components/header'
import { InstagramSection } from '@/components/instagram-section'
import { PackagesSection } from '@/components/packages-section'
import { ProofSection } from '@/components/proof-section'
import { RevealRoot } from '@/components/reveal'
import { HeroStop } from '@/components/street/hero-stop'
import { ProcessStop } from '@/components/street/process-stop'
import { Street } from '@/components/street/street'
import { VideoSection } from '@/components/video-section'

export function HomePage() {
  return (
    <div className="min-h-screen">
      <Header />
      <RevealRoot />
      <main id="conteudo">
        {/* The street stays fixed behind the hero and the pinned build stage, then hands over to solid sections. */}
        <div id="rua" className="relative">
          <Street />
          <HeroStop />
          <ProcessStop />
        </div>
        <VideoSection />
        <AudienceSection />
        <PackagesSection />
        <ProofSection />
        <InstagramSection />
        <FaqSection />
        <ContactSection />
      </main>
      <Footer />
    </div>
  )
}
