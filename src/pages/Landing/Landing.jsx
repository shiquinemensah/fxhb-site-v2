import Nav from "../../components/Nav/Nav";
import Hero from "../../components/Hero/Hero";
import TriOrbs from "../../components/TriOrbs/TriOrbs";
import useFxhbLanding from "../../hooks/useFxhbLanding";
import Walkthrough from "../../components/Walkthrough/Walkthrough";
import MarketSummary from "../../components/MarketSummary/MarketSummary";
import Performance from "../../components/Performance/Performance";
import TopGainers from "../../components/TopGainers/TopGainers";
import TopLosers from "../../components/TopLosers/TopLosers";
import Leaders from "../../components/Leaders/Leaders";
import Signals from "../../components/Signals/Signals";
import ComingSoon from "../../components/ComingSoon/ComingSoon";
import Marketplace from "../../components/Marketplace/Marketplace";
import Community from "../../components/Community/Community";
import TradersIdeas from "../../components/TradersIdeas/TradersIdeas";
import News from "../../components/News/News";
import EconomicCalendar from "../../components/EconomicCalendar/EconomicCalendar";
import Education from "../../components/Education/Education";
import Footer from "../../components/Footer/Footer";
import SplashScreen from "../../components/SplashScreen/SplashScreen";

export default function Landing() {
  useFxhbLanding();

  return (
    
    <div className="app">
      <canvas id="candles" className="bg-candles" aria-hidden="true"></canvas>
      <div className="bg-stars" aria-hidden="true"></div>
      <div className="bg-vignette" aria-hidden="true"></div>
      <div className="bg-noise" aria-hidden="true"></div>

      <Nav />
      <Hero />
      <TriOrbs />
      <Walkthrough/>
      <MarketSummary/>
      <Performance />
      <TopGainers/>
      <TopLosers/>
      <Leaders/>
      <ComingSoon/>
      <Marketplace/>
      <Community/>
      <Signals />
      <TradersIdeas/>
      <News/>
      <EconomicCalendar/>
      <Education/>
      <Footer/>
    </div>
  );
}
