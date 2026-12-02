import Hero from "@/components/Hero";
import OfficersSection from "@/components/OfficersSection";
import VillageVideoSection from "@/components/VillageVideoSection"; // <--- ADD THIS
import NoticeBoard from "@/components/NoticeBoard";
import Footer from "@/components/Footer";

const Home = () => {
  return (
    <>
      <Hero />
      <main className="bg-background">
        <OfficersSection />

        {/* NEW VIDEO SECTION */}
        <VillageVideoSection />

        <NoticeBoard />
        <section className="py-12 px-2 sm:px-6 bg-[#ececff]">
  <h2 className="text-2xl sm:text-3xl font-tiro-marathi-bold text-center mb-10 text-black">Connect With Government</h2>
  <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
    {/* Card 1 */}
    <a
      href="https://digitalindia.gov.in/"
      target="_blank"
      rel="noopener noreferrer"
      className="relative rounded overflow-hidden shadow-lg group"
    >
      <img src="/digital_india.jpg" alt="Digital India" className="w-full h-48 object-cover" />
      <div className="absolute bottom-0 left-0 w-full bg-gray-700 bg-opacity-80 text-white text-lg font-tiro-marathi-semibold text-center py-2 group-hover:bg-opacity-90 transition">
        Digital India
      </div>
    </a>
    {/* Card 2 */}
    <a
      href="https://www.makeinindia.com/"
      target="_blank"
      rel="noopener noreferrer"
      className="relative rounded overflow-hidden shadow-lg group"
    >
      <img src="/make_in_india.jpg" alt="Make in India" className="w-full h-48 object-cover" />
      <div className="absolute bottom-0 left-0 w-full bg-gray-700 bg-opacity-80 text-white text-lg font-tiro-marathi-semibold text-center py-2 group-hover:bg-opacity-90 transition">
        Make in India
      </div>
    </a>
    {/* Card 3 */}
    <a
      href="https://swachhbharat.mygov.in/"
      target="_blank"
      rel="noopener noreferrer"
      className="relative rounded overflow-hidden shadow-lg group"
    >
      <img src="/swatch-bharat.jpg" alt="Swachh Bharat Abhiyaan" className="w-full h-48 object-cover" />
      <div className="absolute bottom-0 left-0 w-full bg-gray-700 bg-opacity-80 text-white text-lg font-tiro-marathi-semibold text-center py-2 group-hover:bg-opacity-90 transition">
        Swachh Bharat Abhiyan
      </div>
    </a>
    {/* Card 4 */}
    <a
      href="https://bharatkeveer.gov.in/"
      target="_blank"
      rel="noopener noreferrer"
      className="relative rounded overflow-hidden shadow-lg group"
    >
      <img src="/bharat-ke-veer.jpg" alt="Bharat ke Veer" className="w-full h-48 object-cover" />
      <div className="absolute bottom-0 left-0 w-full bg-gray-700 bg-opacity-80 text-white text-lg font-tiro-marathi-semibold text-center py-2 group-hover:bg-opacity-90 transition">
        Bharat ke Veer
      </div>
    </a>
    {/* Card 5 */}
    <a
      href="https://www.mygov.in/"
      target="_blank"
      rel="noopener noreferrer"
      className="relative rounded overflow-hidden shadow-lg group"
    >
      <img src="/mygov.png" alt="MyGov" className="w-full h-48 object-cover" />
      <div className="absolute bottom-0 left-0 w-full bg-gray-700 bg-opacity-80 text-white text-lg font-tiro-marathi-semibold text-center py-2 group-hover:bg-opacity-90 transition">
        MyGov- Connect with Gov.
      </div>
    </a>
    {/* Card 6 */}
    <a
      href="https://pmjdy.gov.in/"
      target="_blank"
      rel="noopener noreferrer"
      className="relative rounded overflow-hidden shadow-lg group"
    >
      <img src="/jan_dhan_yojna.jpg" alt="P.M Jan Dhan Yojana" className="w-full h-48 object-cover" />
      <div className="absolute bottom-0 left-0 w-full bg-gray-700 bg-opacity-80 text-white text-lg font-tiro-marathi-semibold text-center py-2 group-hover:bg-opacity-90 transition">
        P.M Jan Dhan Yojana
      </div>
    </a>
    {/* Card 7 */}
    <a
      href="https://www.nsiindia.gov.in/"
      target="_blank"
      rel="noopener noreferrer"
      className="relative rounded overflow-hidden shadow-lg group"
    >
      <img src="/Sukanya_Samriddhi_Yojana_Scheme.jpg" alt="Sukanya Samriddhi Yojana" className="w-full h-48 object-cover" />
      <div className="absolute bottom-0 left-0 w-full bg-gray-700 bg-opacity-80 text-white text-lg font-tiro-marathi-semibold text-center py-2 group-hover:bg-opacity-90 transition">
        Sukanya Samriddhi Yojana
      </div>
    </a>
    {/* Card 8 */}
    <a
      href="https://www.skillindia.gov.in/"
      target="_blank"
      rel="noopener noreferrer"
      className="relative rounded overflow-hidden shadow-lg group"
    >
      <img src="/skill_india.jpg" alt="National Skill Dev. Mission" className="w-full h-48 object-cover" />
      <div className="absolute bottom-0 left-0 w-full bg-gray-700 bg-opacity-80 text-white text-lg font-tiro-marathi-semibold text-center py-2 group-hover:bg-opacity-90 transition">
        National Skill Devel. Mission
      </div>
    </a>
  </div>
</section>
      </main>
      <Footer />
    </>
  );
};

export default Home;
