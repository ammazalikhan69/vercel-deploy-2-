import { Button } from "@/components/ui/button";
import { SiWhatsapp } from "react-icons/si";
import { useSettings } from "@/context/SettingsContext";

interface WhatsAppButtonProps {
  productName: string;
  price: number;
  className?: string;
  label?: string;
  fullWidth?: boolean;
}

export function WhatsAppButton({ 
  productName, 
  price, 
  className = "", 
  label = "Buy Now", 
  fullWidth = false 
}: WhatsAppButtonProps) {
  const { settings } = useSettings();

  const handleWhatsAppClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    const phoneNumber = settings?.whatsappNumber || "923076802896";
    const text = `Hello Fashion Bazar! Main yeh product order karna chahta/chahti hoon:\n\nProduct: ${productName}\nPrice: Rs. ${price.toLocaleString()}\n\nPlease mujhe ordering details provide karein. Shukriya!`;
    const encodedText = encodeURIComponent(text);
    
    window.open(`https://wa.me/${phoneNumber}?text=${encodedText}`, "_blank");
  };

  return (
    <Button 
      onClick={handleWhatsAppClick}
      className={`bg-[#25D366] hover:bg-[#128C7E] text-white font-medium transition-colors duration-300 ${fullWidth ? 'w-full' : ''} ${className}`}
      data-testid={`button-whatsapp-${productName.toLowerCase().replace(/\s+/g, '-')}`}
    >
      <SiWhatsapp className="w-4 h-4 mr-2" />
      {label}
    </Button>
  );
}
