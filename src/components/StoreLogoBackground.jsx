import React from "react";

const StoreLogoBackground = ({ logoUrl, opacity = "opacity-[0.12]" }) => {
  const [logoScaleHeight, setLogoScaleHeight] = React.useState("140%");
  const isTransparentPng = logoUrl && /\.png$/i.test(logoUrl);

  React.useEffect(() => {
    if (logoUrl) {
      const img = new Image();
      img.onload = () => {
        const ratio = img.width / img.height;
        // Calcolo ingombro verticale dopo rotazione 30°: (w*sin(30) + h*cos(30))
        // sin(30) = 0.5, cos(30) ≈ 0.866
        const verticalFactor = (ratio * 0.5) + 0.866;
        
        // Vogliamo che l'ingombro verticale finale sia circa il 110% del contenitore
        let targetScale = 1.1 / verticalFactor;
        targetScale = Math.min(targetScale, 1.4);
        
        setLogoScaleHeight(`${(targetScale * 100).toFixed(1)}%`);
      };
      img.src = logoUrl;
    }
  }, [logoUrl]);

  if (!logoUrl) return null;

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none select-none">
      <img
        src={logoUrl}
        alt=""
        className={`absolute top-1/2 ${opacity}`}
        style={{ 
          left: '70%',
          height: logoScaleHeight,
          transform: "translate(-50%, -50%) rotate(-30deg)",
          filter: "contrast(1.05) brightness(1.05)",
          maxWidth: "none",
          backgroundColor: isTransparentPng ? "white" : "transparent",
          borderRadius: isTransparentPng ? "8px" : "0"
        }}
      />
    </div>
  );
};

export default StoreLogoBackground;
