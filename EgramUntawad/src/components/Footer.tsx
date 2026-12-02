import { Facebook, Twitter, Instagram, Mail, Phone, MapPin } from "lucide-react";
import { useLanguage } from "@/hooks/useLanguage";
import { translations } from "@/lib/translations";

const Footer = () => {
  const { language } = useLanguage();
  const t = translations[language];
  return (
    <footer className="bg-card border-t border-border mt-20">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-10 h-10 bg-hero-gradient rounded-lg flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-xl">GP</span>
              </div>
              <span className="text-xl font-bold text-foreground">{t.footer.grampanchayat}</span>
            </div>
            <p className="text-muted-foreground text-sm">
              {t.footer.description}
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-foreground mb-4">{t.footer.quickLinks}</h3>
            <ul className="space-y-2 text-sm">
              <li><a href="/" className="text-muted-foreground hover:text-primary transition-colors">{t.nav.home}</a></li>
              <li><a href="/about" className="text-muted-foreground hover:text-primary transition-colors">{t.nav.about}</a></li>
              <li><a href="/services" className="text-muted-foreground hover:text-primary transition-colors">{t.nav.services}</a></li>
              <li><a href="/contact" className="text-muted-foreground hover:text-primary transition-colors">{t.nav.contact}</a></li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-foreground mb-4">{t.footer.contactInfo}</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start space-x-2">
                <MapPin className="w-4 h-4 text-primary mt-0.5" />
                <span className="text-muted-foreground">गाव कार्यालय, जिल्हा नाव</span>
              </li>
              <li className="flex items-center space-x-2">
                <Phone className="w-4 h-4 text-primary" />
                <span className="text-muted-foreground">+91 12345 67890</span>
              </li>
              <li className="flex items-center space-x-2">
                <Mail className="w-4 h-4 text-primary" />
                <span className="text-muted-foreground">info@grampanchayat.gov.in</span>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-foreground mb-4">{t.footer.followUs}</h3>
            <div className="flex space-x-4">
              <a href="#" className="w-10 h-10 bg-muted rounded-full flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors">
                <Facebook className="w-5 h-5" />
              </a>
              <a href="#" className="w-10 h-10 bg-muted rounded-full flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors">
                <Twitter className="w-5 h-5" />
              </a>
              <a href="#" className="w-10 h-10 bg-muted rounded-full flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors">
                <Instagram className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-border mt-8 pt-8 text-center text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} Gram Panchayat. {t.footer.copyright}</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
