// app/customize/[id]/page.js
"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  ArrowLeft,
  Download,
  RotateCcw,
  Upload,
  Palette,
  Hash,
  Shirt,
  Users,
  Copy,
  Save,
  Eye,
  EyeOff,
  Trash2,
  Camera,
  RefreshCw,
  ShoppingCart,
  Loader2,
  Plus,
  Minus,
  MessageCircle,
  Type,
  Zap,
  Image,
  Video,
} from "lucide-react";
import Link from "next/link";
import { products } from "@/app/assets/data/productsData";
import ThreeDUniform, { UniformStyle } from "@/app/componets/ThreeDUniform.jsx";
import { useCart } from "@/app/context/CartContext.jsx";

// Type definitions
const CustomizationTab = {
  DESIGN: "design",
  TEAM: "team",
  EXPORT: "export",
};

const LogoPosition = {
  CHEST: "chest",
  LEFT_SLEEVE: "leftSleeve",
  RIGHT_SLEEVE: "rightSleeve",
  BACK: "back",
  TEAM_LOGO: "teamLogo",
};

export default function ThreeDCustomizePage() {
  const params = useParams();
  const router = useRouter();
  const [product, setProduct] = useState(null);
  const [activeTab, setActiveTab] = useState(CustomizationTab.DESIGN);
  const [teamKits, setTeamKits] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showPlayerInfo, setShowPlayerInfo] = useState(true);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isAddingToCart, setIsAddingToCart] = useState(false);

  // Use cart context with new functions
  const { addCustomizedUniformToCart, cartItems } = useCart();

  const canvasRef = useRef();

  // ✅ ENHANCED customization state with NEW FEATURES
  const [customization, setCustomization] = useState({
    // Basic Colors
    color: "#1e40af",
    sleeveColor: "#1e40af",
    collarColor: "#ffffff",
    pattern: null,

    // Logos
    logos: {
      [LogoPosition.CHEST]: null,
      [LogoPosition.LEFT_SLEEVE]: null,
      [LogoPosition.RIGHT_SLEEVE]: null,
      [LogoPosition.BACK]: null,
    },

    // Team Info
    teamName: "",
    [LogoPosition.TEAM_LOGO]: null,
    defaultPlayerName: "PLAYER",
    defaultPlayerNumber: "10",
    style: UniformStyle.T_SHIRT,

    // ✅ NEW: Font Settings
    fontFamily: "Arial",
    playerNameFont: "Arial",
    playerNumberFont: "Arial",

    // ✅ NEW: Advanced Features
    reflectiveStrips: false,
    referenceImages: {
      front: null,
      back: null,
    },
    referenceVideo: null,
    customDesigns: [], // Koi bhi custom files
  });

  const [logoPreviews, setLogoPreviews] = useState({
    [LogoPosition.CHEST]: null,
    [LogoPosition.LEFT_SLEEVE]: null,
    [LogoPosition.RIGHT_SLEEVE]: null,
    [LogoPosition.BACK]: null,
    [LogoPosition.TEAM_LOGO]: null,
  });

  // ✅ NEW: Available fonts
  const availableFonts = [
    { id: "arial", name: "Arial", family: "Arial, sans-serif" },
    { id: "helvetica", name: "Helvetica", family: "Helvetica, sans-serif" },
    {
      id: "times",
      name: "Times New Roman",
      family: "'Times New Roman', serif",
    },
    { id: "impact", name: "Impact", family: "Impact, sans-serif" },
    { id: "verdana", name: "Verdana", family: "Verdana, sans-serif" },
    { id: "custom", name: "Custom Font", family: "" },
  ];

  // Team players state - FIXED: Use proper unique IDs
  const [teamPlayers, setTeamPlayers] = useState([
    {
      id: `player-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: "Player 1",
      number: "1",
      size: "M",
      position: "Player",
      // ✅ NEW: Player-specific font
      fontFamily: "Arial",
    },
  ]);

  // Uniform styles
  const uniformStyles = [
    { id: UniformStyle.T_SHIRT, name: "T-Shirt" },
    { id: UniformStyle.POLO, name: "Polo Shirt" },
    { id: UniformStyle.JERSEY, name: "Jersey" },
    { id: UniformStyle.HOODIE, name: "Hoodie" },
  ];

  // Load product
  useEffect(() => {
    const loadProduct = async () => {
      try {
        setIsLoading(true);
        const foundProduct = products.find((p) => p.id === params.id);
        if (foundProduct) {
          setProduct(foundProduct);
          setCustomization((prev) => ({
            ...prev,
            color: foundProduct.colors?.[0] || "#1e40af",
            sleeveColor: foundProduct.colors?.[0] || "#1e40af",
          }));
        }
      } catch (error) {
        console.error("Error loading product:", error);
      } finally {
        setIsLoading(false);
      }
    };

    if (params.id) loadProduct();
  }, [params.id]);

  // Load saved kits
  useEffect(() => {
    const savedKits = JSON.parse(localStorage.getItem("teamKits") || "[]");
    setTeamKits(savedKits);
  }, []);

  // Calculate price - ✅ UPDATED with new features pricing
  const calculateUniformPrice = useCallback(() => {
    const basePrice = product?.price || 2499;
    const logoPrice = customization.logos.chest ? 500 : 0;
    const reflectivePrice = customization.reflectiveStrips ? 300 : 0;
    const customFontPrice = customization.fontFamily === "custom" ? 200 : 0;

    const playerPrice = teamPlayers.length * basePrice;
    const totalPrice =
      (playerPrice + logoPrice + reflectivePrice + customFontPrice) / 100;

    return totalPrice;
  }, [
    product,
    customization.logos.chest,
    customization.reflectiveStrips,
    customization.fontFamily,
    teamPlayers.length,
  ]);

  const calculateTotalPrice = useCallback(() => {
    return calculateUniformPrice().toFixed(2);
  }, [calculateUniformPrice]);

  // ✅ NEW: Share on WhatsApp function
  const shareOnWhatsApp = useCallback(() => {
    if (teamPlayers.length === 0) {
      alert("No team data to share");
      return;
    }

    const teamSummary = `
🏀 *Team Design Summary* 🏀

*Team Name:* ${customization.teamName || "Not set"}
*Uniform Style:* ${customization.style}
*Players Count:* ${teamPlayers.length}

*Players List:*
${teamPlayers.map((player) => `• ${player.name} #${player.number}`).join("\n")}

*Design Features:*
• Main Color: ${customization.color}
• Font: ${customization.fontFamily}
• Reflective Strips: ${customization.reflectiveStrips ? "Yes" : "No"}
• Logos: ${Object.values(customization.logos).filter(Boolean).length}

*Total Price:* $${calculateTotalPrice()}
    `.trim();

    const encodedMessage = encodeURIComponent(teamSummary);
    const whatsappUrl = `https://wa.me/?text=${encodedMessage}`;

    window.open(whatsappUrl, "_blank");
  }, [customization, teamPlayers, calculateTotalPrice]);

  // ✅ NEW: Download as PDF function
  const downloadAsPDF = useCallback(() => {
    // Simple PDF download using window.print()
    const printContent = `
      <html>
        <head>
          <title>Team Design Summary</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; }
            .header { text-align: center; margin-bottom: 30px; }
            .section { margin-bottom: 20px; }
            .player-list { margin-left: 20px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Team Design Summary</h1>
            <h2>${customization.teamName || "Unnamed Team"}</h2>
          </div>
          
          <div class="section">
            <h3>Team Details</h3>
            <p><strong>Uniform Style:</strong> ${customization.style}</p>
            <p><strong>Total Players:</strong> ${teamPlayers.length}</p>
            <p><strong>Main Color:</strong> ${customization.color}</p>
            <p><strong>Font Family:</strong> ${customization.fontFamily}</p>
            <p><strong>Reflective Strips:</strong> ${
              customization.reflectiveStrips ? "Yes" : "No"
            }</p>
          </div>

          <div class="section">
            <h3>Players List</h3>
            <div class="player-list">
              ${teamPlayers
                .map(
                  (player) =>
                    `<p>• ${player.name} #${player.number} (${player.size})</p>`
                )
                .join("")}
            </div>
          </div>

          <div class="section">
            <h3>Pricing</h3>
            <p><strong>Total Price:</strong> $${calculateTotalPrice()}</p>
          </div>

          <div class="section">
            <p><em>Generated on: ${new Date().toLocaleDateString()}</em></p>
          </div>
        </body>
      </html>
    `;

    const printWindow = window.open("", "_blank");
    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.print();
  }, [customization, teamPlayers, calculateTotalPrice]);

  // Add to cart function - ✅ UPDATED WITH ALL NEW FEATURES
  const handleAddToCart = useCallback(async () => {
    if (!customization.teamName?.trim()) {
      alert("Please enter a team name before adding to cart");
      return;
    }

    if (teamPlayers.length === 0) {
      alert("Please add at least one player to the team");
      return;
    }

    setIsAddingToCart(true);

    try {
      // Base product information
      const baseProduct = {
        id: product?.id || `custom-base-${Date.now()}`,
        name: `${customization.teamName} Uniform`,
        price: calculateUniformPrice() * 100,
        image: product?.image || "/uniform-thumbnail.jpg",
        description: `Custom ${customization.style} uniform`,
        category: "custom-uniforms",
      };

      // ✅ ENHANCED: Complete customization data with ALL features
      const completeCustomization = {
        // Basic Info
        teamName: customization.teamName,
        style: customization.style,
        color: customization.color,
        sleeveColor: customization.sleeveColor,
        collarColor: customization.collarColor,

        // Logos
        logos: customization.logos,
        teamLogo: customization.teamLogo,

        // Player Defaults
        defaultPlayerName: customization.defaultPlayerName,
        defaultPlayerNumber: customization.defaultPlayerNumber,

        // ✅ NEW: Font Settings
        fontFamily: customization.fontFamily,
        playerNameFont: customization.playerNameFont,
        playerNumberFont: customization.playerNumberFont,

        // ✅ NEW: Advanced Features
        reflectiveStrips: customization.reflectiveStrips,
        referenceImages: customization.referenceImages,
        referenceVideo: customization.referenceVideo,
        customDesigns: customization.customDesigns,

        // Players with their fonts
        players: teamPlayers,
        createdAt: new Date().toISOString(),
      };

      // Add all players to cart as separate items
      addCustomizedUniformToCart(
        baseProduct,
        teamPlayers,
        completeCustomization
      );

      // Success message with details
      alert(
        `✅ Successfully added ${teamPlayers.length} custom uniform${
          teamPlayers.length !== 1 ? "s" : ""
        } to cart!\n\n` +
          `Team: ${customization.teamName}\n` +
          `Style: ${customization.style}\n` +
          `Font: ${customization.fontFamily}\n` +
          `Reflective: ${customization.reflectiveStrips ? "Yes" : "No"}\n` +
          `Players: ${teamPlayers.length}`
      );

      // Redirect to cart page
      router.push("/cart");
    } catch (error) {
      console.error("Error adding to cart:", error);
      alert("❌ Failed to add uniforms to cart. Please try again.");
    } finally {
      setIsAddingToCart(false);
    }
  }, [
    customization,
    teamPlayers,
    calculateUniformPrice,
    product,
    addCustomizedUniformToCart,
    router,
  ]);

  // Customization handler
  const handleCustomizationChange = useCallback((key, value) => {
    if (key.startsWith("logos.")) {
      const logoKey = key.split(".")[1];
      setCustomization((prev) => ({
        ...prev,
        logos: {
          ...prev.logos,
          [logoKey]: value,
        },
      }));
    } else if (key.startsWith("referenceImages.")) {
      const imageKey = key.split(".")[1];
      setCustomization((prev) => ({
        ...prev,
        referenceImages: {
          ...prev.referenceImages,
          [imageKey]: value,
        },
      }));
    } else {
      setCustomization((prev) => ({ ...prev, [key]: value }));
    }
  }, []);

  // ✅ ENHANCED: File upload handler for all types
  const handleFileUpload = useCallback(
    (type, event) => {
      const file = event.target.files[0];
      if (!file) return;

      // File size check (10MB for videos, 5MB for images)
      const maxSize =
        type === "referenceVideo" ? 10 * 1024 * 1024 : 5 * 1024 * 1024;
      if (file.size > maxSize) {
        alert(`Please select a file smaller than ${maxSize / 1024 / 1024}MB`);
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        switch (type) {
          case "chest":
          case "leftSleeve":
          case "rightSleeve":
          case "back":
          case "teamLogo":
            setLogoPreviews((prev) => ({ ...prev, [type]: e.target.result }));
            if (type === "teamLogo") {
              handleCustomizationChange("teamLogo", e.target.result);
            } else {
              handleCustomizationChange(`logos.${type}`, e.target.result);
            }
            break;

          case "frontReference":
          case "backReference":
            const imageKey = type === "frontReference" ? "front" : "back";
            handleCustomizationChange("referenceImages", {
              ...customization.referenceImages,
              [imageKey]: e.target.result,
            });
            break;

          case "referenceVideo":
            handleCustomizationChange("referenceVideo", e.target.result);
            break;

          case "customDesign":
            const newDesign = {
              id: Date.now(),
              type: file.type,
              name: file.name,
              data: e.target.result,
              uploadedAt: new Date().toISOString(),
            };
            handleCustomizationChange("customDesigns", [
              ...customization.customDesigns,
              newDesign,
            ]);
            break;

          case "customFont":
            // Custom font handling
            const fontFamily = `CustomFont-${Date.now()}`;
            handleCustomizationChange("fontFamily", fontFamily);
            break;
        }
      };

      reader.onerror = () => {
        alert("Error reading file. Please try again.");
      };

      reader.readAsDataURL(file);
      event.target.value = "";
    },
    [customization, handleCustomizationChange]
  );

  // Remove uploaded item
  const removeUpload = useCallback(
    (type, index = null) => {
      switch (type) {
        case "chest":
        case "leftSleeve":
        case "rightSleeve":
        case "back":
        case "teamLogo":
          setLogoPreviews((prev) => ({ ...prev, [type]: null }));
          if (type === "teamLogo") {
            handleCustomizationChange("teamLogo", null);
          } else {
            handleCustomizationChange(`logos.${type}`, null);
          }
          break;

        case "frontReference":
          handleCustomizationChange("referenceImages", {
            ...customization.referenceImages,
            front: null,
          });
          break;

        case "backReference":
          handleCustomizationChange("referenceImages", {
            ...customization.referenceImages,
            back: null,
          });
          break;

        case "referenceVideo":
          handleCustomizationChange("referenceVideo", null);
          break;

        case "customDesign":
          const newDesigns = customization.customDesigns.filter(
            (_, i) => i !== index
          );
          handleCustomizationChange("customDesigns", newDesigns);
          break;
      }
    },
    [customization, handleCustomizationChange]
  );

  // Apply design to all players - ✅ UPDATED with font
  const applyToAllPlayers = useCallback(() => {
    setTeamPlayers((players) =>
      players.map((player) => ({
        ...player,
        name: customization.defaultPlayerName,
        number: customization.defaultPlayerNumber,
        fontFamily: customization.fontFamily, // ✅ Apply font to all
      }))
    );
    alert("Design and font applied to all players!");
  }, [customization]);

  // Add new player - ✅ UPDATED with font
  const handleAddPlayer = useCallback(() => {
    if (teamPlayers.length >= 25) {
      alert("Maximum 25 players allowed per team");
      return;
    }

    const newPlayer = {
      id: `player-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name:
        customization.defaultPlayerName || `Player ${teamPlayers.length + 1}`,
      number: customization.defaultPlayerNumber || `${teamPlayers.length + 1}`,
      size: "M",
      position: "Player",
      fontFamily: customization.fontFamily, // ✅ Default font
    };

    setTeamPlayers((prev) => [...prev, newPlayer]);
  }, [teamPlayers.length, customization]);

  // Remove player
  const handleRemovePlayer = useCallback(
    (playerId) => {
      if (teamPlayers.length <= 1) {
        alert("Team must have at least 1 player");
        return;
      }

      setTeamPlayers((prev) => prev.filter((p) => p.id !== playerId));
    },
    [teamPlayers.length]
  );

  // Update player - ✅ UPDATED with font
  const handleUpdatePlayer = useCallback((playerId, field, value) => {
    setTeamPlayers((prev) =>
      prev.map((player) =>
        player.id === playerId ? { ...player, [field]: value } : player
      )
    );
  }, []);

  // Save team kit
  const saveTeamKit = useCallback(() => {
    if (!customization.teamName.trim()) {
      alert("Please enter a team name");
      return;
    }

    const teamKit = {
      id: Date.now(),
      name: customization.teamName,
      style: customization.style,
      customization: { ...customization },
      players: [...teamPlayers],
      timestamp: new Date().toISOString(),
    };

    const updatedKits = [...teamKits, teamKit];
    setTeamKits(updatedKits);
    localStorage.setItem("teamKits", JSON.stringify(updatedKits));

    alert(`Team "${customization.teamName}" saved successfully!`);
  }, [customization, teamPlayers, teamKits]);

  // Load team kit
  const loadTeamKit = useCallback((kit) => {
    setCustomization(kit.customization);

    // FIXED: Ensure loaded players have unique IDs
    const playersWithUniqueIds = kit.players.map((player) => ({
      ...player,
      id:
        player.id ||
        `player-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    }));

    setTeamPlayers(playersWithUniqueIds);
    setActiveTab(CustomizationTab.TEAM);

    setLogoPreviews({
      [LogoPosition.CHEST]: kit.customization.logos?.chest || null,
      [LogoPosition.LEFT_SLEEVE]: kit.customization.logos?.leftSleeve || null,
      [LogoPosition.RIGHT_SLEEVE]: kit.customization.logos?.rightSleeve || null,
      [LogoPosition.BACK]: kit.customization.logos?.back || null,
      [LogoPosition.TEAM_LOGO]: kit.customization.teamLogo || null,
    });
  }, []);

  // Delete team kit
  const deleteTeamKit = useCallback(
    (kitId) => {
      if (!confirm("Are you sure you want to delete this team kit?")) return;

      const updatedKits = teamKits.filter((kit) => kit.id !== kitId);
      setTeamKits(updatedKits);
      localStorage.setItem("teamKits", JSON.stringify(updatedKits));

      alert("Team kit deleted successfully!");
    },
    [teamKits]
  );

  // Export team data
  const exportTeamData = useCallback(() => {
    if (teamPlayers.length === 0) {
      alert("No players to export");
      return;
    }

    const teamData = {
      teamName: customization.teamName || "Unnamed Team",
      style: customization.style,
      customization: customization,
      players: teamPlayers,
      exportDate: new Date().toISOString(),
      version: "1.0",
    };

    const dataStr = JSON.stringify(teamData, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement("a");
    link.download = `${customization.teamName || "team"}-design.json`;
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
  }, [customization, teamPlayers]);

  // Import team data
  const importTeamData = useCallback(
    (event) => {
      const file = event.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const teamData = JSON.parse(e.target.result);

          if (!teamData.players || !Array.isArray(teamData.players)) {
            throw new Error("Invalid team data format");
          }

          setCustomization(teamData.customization || customization);

          // FIXED: Ensure imported players have unique IDs
          const playersWithUniqueIds = teamData.players.map((player) => ({
            ...player,
            id:
              player.id ||
              `player-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          }));

          setTeamPlayers(playersWithUniqueIds);

          alert("Team data imported successfully!");
        } catch (error) {
          alert("Error importing team data: " + error.message);
        }
      };

      reader.readAsText(file);
      event.target.value = "";
    },
    [customization]
  );

  // Reset customization - FIXED: Generate unique IDs for reset players
  const handleResetCustomization = useCallback(() => {
    if (!confirm("Are you sure you want to reset all customization?")) return;

    setCustomization({
      color: "#1e40af",
      sleeveColor: "#1e40af",
      collarColor: "#ffffff",
      pattern: null,
      logos: {
        [LogoPosition.CHEST]: null,
        [LogoPosition.LEFT_SLEEVE]: null,
        [LogoPosition.RIGHT_SLEEVE]: null,
        [LogoPosition.BACK]: null,
      },
      teamName: "",
      [LogoPosition.TEAM_LOGO]: null,
      defaultPlayerName: "PLAYER",
      defaultPlayerNumber: "10",
      style: UniformStyle.T_SHIRT,
      fontFamily: "Arial",
      playerNameFont: "Arial",
      playerNumberFont: "Arial",
      reflectiveStrips: false,
      referenceImages: { front: null, back: null },
      referenceVideo: null,
      customDesigns: [],
    });

    setLogoPreviews({
      [LogoPosition.CHEST]: null,
      [LogoPosition.LEFT_SLEEVE]: null,
      [LogoPosition.RIGHT_SLEEVE]: null,
      [LogoPosition.BACK]: null,
      [LogoPosition.TEAM_LOGO]: null,
    });

    // FIXED: Generate unique IDs for reset players
    setTeamPlayers([
      {
        id: `player-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        name: "Player 1",
        number: "1",
        size: "M",
        position: "Player",
        fontFamily: "Arial",
      },
    ]);
  }, []);

  // Download 2D Image
  const download2DImage = useCallback(async () => {
    try {
      setIsDownloading(true);
      await new Promise((resolve) => setTimeout(resolve, 500));

      const canvas = document.querySelector("canvas");
      if (!canvas) {
        alert("3D canvas not found. Please wait for the 3D viewer to load.");
        setIsDownloading(false);
        return;
      }

      const tempCanvas = document.createElement("canvas");
      tempCanvas.width = canvas.width;
      tempCanvas.height = canvas.height;
      const tempCtx = tempCanvas.getContext("2d");

      tempCtx.fillStyle = "#1a202c";
      tempCtx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);
      tempCtx.drawImage(canvas, 0, 0);

      const dataURL = tempCanvas.toDataURL("image/png", 1.0);
      const link = document.createElement("a");
      const fileName = `uniform-${
        customization.teamName || "design"
      }-${Date.now()}.png`;
      link.download = fileName;
      link.href = dataURL;

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      alert("✅ 2D image downloaded successfully!");
    } catch (error) {
      console.error("Error downloading 2D image:", error);
      alert("❌ Failed to download 2D image. Please try again.");
    } finally {
      setIsDownloading(false);
    }
  }, [customization.teamName]);

  // Force refresh 3D viewer
  const forceRefreshViewer = useCallback(() => {
    setCustomization((prev) => ({ ...prev }));
  }, []);

  // Cart items count
  const cartItemsCount = cartItems.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-gray-700">
            Loading 3D Customizer...
          </h2>
        </div>
      </div>
    );
  }

  // Product not found
  if (!product) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2">Product Not Found</h2>
          <p className="text-gray-600 mb-4">
            The product you're looking for doesn't exist.
          </p>
          <Link href="/products">
            <Button>Back to Products</Button>
          </Link>
        </div>
      </div>
    );
  }

  const presetColors = [
    "#1e40af",
    "#dc2626",
    "#16a34a",
    "#000000",
    "#ffffff",
    "#ca8a04",
    "#7c3aed",
    "#64748b",
    "#0ea5e9",
    "#ef4444",
    "#84cc16",
    "#f59e0b",
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between mb-6 gap-4">
          <div className="flex items-center gap-4">
            <Link href={`/products/${product.id}`}>
              <Button variant="outline" className="flex items-center gap-2">
                <ArrowLeft className="w-4 h-4" />
                Back to Product
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold">
                3D Customize: {product.name}
              </h1>
              <p className="text-gray-600">
                Design your team uniforms with real-time 3D preview
              </p>
            </div>
          </div>

          <div className="flex gap-2 flex-wrap">
            {/* Team info */}
            {customization.teamName?.trim() && (
              <div className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                {customization.teamName}
              </div>
            )}

            {/* Player count */}
            {teamPlayers.length > 0 && (
              <div className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                {teamPlayers.length} Player{teamPlayers.length !== 1 ? "s" : ""}
              </div>
            )}

            {/* Pricing */}
            <div className="text-right min-w-[120px]">
              <div className="text-sm text-gray-600">Total</div>
              <div className="text-lg font-bold text-green-600">
                ${calculateTotalPrice()}
              </div>
            </div>

            <Button
              variant="outline"
              onClick={() => setShowPlayerInfo(!showPlayerInfo)}
              className="flex items-center gap-2"
            >
              {showPlayerInfo ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
              {showPlayerInfo ? "Hide Info" : "Show Info"}
            </Button>

            <Button
              onClick={forceRefreshViewer}
              variant="outline"
              className="flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              Refresh 3D
            </Button>

            <Button
              onClick={download2DImage}
              disabled={isDownloading}
              variant="outline"
              className="flex items-center gap-2"
            >
              {isDownloading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Camera className="w-4 h-4" />
              )}
              Download 2D
            </Button>

            <Button
              variant="outline"
              onClick={handleResetCustomization}
              className="flex items-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </Button>

            {/* Add to Cart - UPDATED BUTTON */}
            <Button
              onClick={handleAddToCart}
              className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-6"
              disabled={
                !customization.teamName?.trim() ||
                teamPlayers.length === 0 ||
                isAddingToCart
              }
            >
              {isAddingToCart ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <ShoppingCart className="w-4 h-4" />
              )}
              Add {teamPlayers.length} Uniform
              {teamPlayers.length !== 1 ? "s" : ""} to Cart
            </Button>

            {/* Cart Link */}
            <Link href="/cart">
              <Button variant="outline" className="relative">
                <ShoppingCart className="w-4 h-4" />
                {cartItemsCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {cartItemsCount}
                  </span>
                )}
              </Button>
            </Link>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b mb-6">
          {Object.values(CustomizationTab).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 font-medium capitalize transition-colors ${
                activeTab === tab
                  ? "border-b-2 border-blue-600 text-blue-600"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              {tab === CustomizationTab.DESIGN && "Design"}
              {tab === CustomizationTab.TEAM && `Team (${teamPlayers.length})`}
              {tab === CustomizationTab.EXPORT && "Export"}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 3D Preview Area */}
          <div className="lg:col-span-2">
            <Card className="border-0 shadow-lg">
              <CardContent className="p-0">
                <ThreeDUniform
                  style={customization.style}
                  color={customization.color}
                  sleeveColor={customization.sleeveColor}
                  collarColor={customization.collarColor}
                  logos={customization.logos}
                  playerName={
                    showPlayerInfo ? customization.defaultPlayerName : ""
                  }
                  playerNumber={
                    showPlayerInfo ? customization.defaultPlayerNumber : ""
                  }
                  teamLogo={customization.teamLogo}
                  // ✅ NEW PROPS
                  fontFamily={customization.fontFamily}
                  reflectiveStrips={customization.reflectiveStrips}
                />
              </CardContent>
            </Card>

            {/* Design Info - UPDATED with new features */}
            <div className="mt-4 p-4 bg-white rounded-lg border">
              <h3 className="font-semibold mb-3">Design Specifications</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <div
                    className="w-4 h-4 rounded border"
                    style={{ backgroundColor: customization.color }}
                  ></div>
                  <span>Main: {customization.color}</span>
                </div>
                <div>
                  <span>Font: {customization.fontFamily}</span>
                </div>
                <div>
                  <span>
                    Reflective: {customization.reflectiveStrips ? "Yes" : "No"}
                  </span>
                </div>
                <div>
                  <span>
                    Logos:{" "}
                    {Object.values(customization.logos).filter(Boolean).length}
                  </span>
                </div>
                <div>
                  <span>Team: {customization.teamName || "Not named"}</span>
                </div>
                <div>
                  <span>Players: {teamPlayers.length}</span>
                </div>
                <div>
                  <span>
                    Custom Designs: {customization.customDesigns.length}
                  </span>
                </div>
                <div>
                  <span>
                    Reference:{" "}
                    {customization.referenceImages.front ||
                    customization.referenceImages.back
                      ? "Yes"
                      : "No"}
                  </span>
                </div>
              </div>

              {/* Quick Cart Info */}
              <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
                  <ShoppingCart className="w-4 h-4" />
                  Ready for Cart
                </h4>
                <div className="text-xs text-gray-600 space-y-1">
                  <div>• Each player will be added as separate item</div>
                  <div>• All customization details will be saved</div>
                  <div>• Team information will be preserved</div>
                  <div>• Player names and numbers will be included</div>
                  <div>• Font settings and reflective strips included</div>
                </div>
              </div>
            </div>
          </div>

          {/* Customization Controls */}
          <div className="space-y-6">
            {activeTab === CustomizationTab.DESIGN && (
              <DesignTab
                customization={customization}
                handleCustomizationChange={handleCustomizationChange}
                logoPreviews={logoPreviews}
                handleFileUpload={handleFileUpload}
                removeUpload={removeUpload}
                uniformStyles={uniformStyles}
                presetColors={presetColors}
                availableFonts={availableFonts}
              />
            )}

            {activeTab === CustomizationTab.TEAM && (
              <TeamTab
                teamPlayers={teamPlayers}
                updatePlayer={handleUpdatePlayer}
                removePlayer={handleRemovePlayer}
                addPlayer={handleAddPlayer}
                applyToAllPlayers={applyToAllPlayers}
                customization={customization}
                availableFonts={availableFonts}
              />
            )}

            {activeTab === CustomizationTab.EXPORT && (
              <ExportTab
                teamKits={teamKits}
                loadTeamKit={loadTeamKit}
                deleteTeamKit={deleteTeamKit}
                exportTeamData={exportTeamData}
                importTeamData={importTeamData}
                teamPlayers={teamPlayers}
                customization={customization}
                saveTeamKit={saveTeamKit}
                // ✅ NEW: WhatsApp and PDF functions
                shareOnWhatsApp={shareOnWhatsApp}
                downloadAsPDF={downloadAsPDF}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ✅ UPDATED DesignTab Component with NEW FEATURES
function DesignTab({
  customization,
  handleCustomizationChange,
  logoPreviews,
  handleFileUpload,
  removeUpload,
  uniformStyles,
  presetColors,
  availableFonts,
}) {
  return (
    <div className="space-y-6">
      {/* Uniform Style */}
      <Card>
        <CardContent className="p-4">
          <h3 className="font-semibold mb-3">Uniform Style</h3>
          <div className="grid grid-cols-2 gap-2">
            {uniformStyles.map((style) => (
              <button
                key={style.id}
                onClick={() => handleCustomizationChange("style", style.id)}
                className={`p-3 border rounded-lg text-sm font-medium transition-colors ${
                  customization.style === style.id
                    ? "border-blue-500 bg-blue-50 text-blue-700"
                    : "border-gray-300 hover:border-gray-400"
                }`}
              >
                {style.name}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* ✅ NEW: Font Selection */}
      <Card>
        <CardContent className="p-4">
          <h3 className="font-semibold mb-3 flex items-center gap-2">
            <Type className="w-4 h-4" />
            Font Selection
          </h3>
          <div className="space-y-3">
            <div>
              <Label className="text-sm">Main Font Family</Label>
              <select
                value={customization.fontFamily}
                onChange={(e) =>
                  handleCustomizationChange("fontFamily", e.target.value)
                }
                className="w-full p-2 border rounded-md text-sm"
              >
                {availableFonts.map((font) => (
                  <option key={font.id} value={font.family || font.id}>
                    {font.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Custom Font Upload */}
            <div>
              <Label className="text-sm">Upload Custom Font</Label>
              <Input
                type="file"
                accept=".ttf,.otf,.woff,.woff2"
                onChange={(e) => handleFileUpload("customFont", e)}
                className="mt-1"
              />
              <p className="text-xs text-gray-500">TTF, OTF, WOFF formats</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Colors */}
      <Card>
        <CardContent className="p-4">
          <h3 className="font-semibold mb-3">Colors</h3>
          <div className="space-y-3">
            <div>
              <Label className="text-sm">Main Color</Label>
              <div className="flex gap-2 mt-1 flex-wrap">
                {presetColors.map((color) => (
                  <button
                    key={color}
                    onClick={() => handleCustomizationChange("color", color)}
                    className={`w-6 h-6 rounded border-2 ${
                      customization.color === color
                        ? "border-blue-500 scale-110"
                        : "border-gray-300"
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
                <Input
                  type="color"
                  value={customization.color}
                  onChange={(e) =>
                    handleCustomizationChange("color", e.target.value)
                  }
                  className="w-8 h-8 p-1"
                />
              </div>
            </div>

            <div>
              <Label className="text-sm">Sleeve Color</Label>
              <div className="flex gap-2 mt-1 flex-wrap">
                {presetColors.map((color) => (
                  <button
                    key={color}
                    onClick={() =>
                      handleCustomizationChange("sleeveColor", color)
                    }
                    className={`w-6 h-6 rounded border-2 ${
                      customization.sleeveColor === color
                        ? "border-blue-500 scale-110"
                        : "border-gray-300"
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
                <Input
                  type="color"
                  value={customization.sleeveColor}
                  onChange={(e) =>
                    handleCustomizationChange("sleeveColor", e.target.value)
                  }
                  className="w-8 h-8 p-1"
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ✅ ENHANCED: Logo Uploads with Multiple Positions */}
      <Card>
        <CardContent className="p-4">
          <h3 className="font-semibold mb-3">Logos & Graphics</h3>
          <div className="space-y-3">
            {[
              { key: "chest", label: "Chest Logo" },
              { key: "back", label: "Back Logo" },
              { key: "leftSleeve", label: "Left Sleeve Logo" },
              { key: "rightSleeve", label: "Right Sleeve Logo" },
              { key: "teamLogo", label: "Team Logo" },
            ].map((item) => (
              <div key={item.key}>
                <Label className="text-sm">{item.label}</Label>
                <Input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileUpload(item.key, e)}
                />
                {logoPreviews[item.key] && (
                  <div className="mt-2 flex items-center gap-2">
                    <img
                      src={logoPreviews[item.key]}
                      alt={item.label}
                      className="w-12 h-12 object-contain border rounded"
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => removeUpload(item.key)}
                    >
                      Remove
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* ✅ NEW: Advanced Features */}
      <Card>
        <CardContent className="p-4">
          <h3 className="font-semibold mb-3 flex items-center gap-2">
            <Zap className="w-4 h-4" />
            Advanced Features
          </h3>

          {/* Reflective Strips */}
          <div className="flex items-center justify-between mb-4">
            <div>
              <Label htmlFor="reflective" className="text-sm">
                Reflective Strips
              </Label>
              <p className="text-xs text-gray-500">
                Add reflective material for visibility
              </p>
            </div>
            <input
              id="reflective"
              type="checkbox"
              checked={customization.reflectiveStrips}
              onChange={(e) =>
                handleCustomizationChange("reflectiveStrips", e.target.checked)
              }
              className="w-4 h-4"
            />
          </div>

          {/* Reference Images */}
          <div className="space-y-3">
            <div>
              <Label className="text-sm flex items-center gap-2">
                <Image className="w-4 h-4" />
                Front Reference Image
              </Label>
              <Input
                type="file"
                accept="image/*"
                onChange={(e) => handleFileUpload("frontReference", e)}
              />
              {customization.referenceImages.front && (
                <div className="mt-2 flex items-center gap-2">
                  <img
                    src={customization.referenceImages.front}
                    alt="Front reference"
                    className="w-12 h-12 object-contain border rounded"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => removeUpload("frontReference")}
                  >
                    Remove
                  </Button>
                </div>
              )}
            </div>

            <div>
              <Label className="text-sm flex items-center gap-2">
                <Image className="w-4 h-4" />
                Back Reference Image
              </Label>
              <Input
                type="file"
                accept="image/*"
                onChange={(e) => handleFileUpload("backReference", e)}
              />
              {customization.referenceImages.back && (
                <div className="mt-2 flex items-center gap-2">
                  <img
                    src={customization.referenceImages.back}
                    alt="Back reference"
                    className="w-12 h-12 object-contain border rounded"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => removeUpload("backReference")}
                  >
                    Remove
                  </Button>
                </div>
              )}
            </div>

            {/* Reference Video */}
            <div>
              <Label className="text-sm flex items-center gap-2">
                <Video className="w-4 h-4" />
                Reference Video (Optional)
              </Label>
              <Input
                type="file"
                accept="video/*"
                onChange={(e) => handleFileUpload("referenceVideo", e)}
              />
              <p className="text-xs text-gray-500">MP4, MOV files up to 10MB</p>
              {customization.referenceVideo && (
                <div className="mt-2 flex items-center gap-2">
                  <div className="px-3 py-1 bg-blue-100 text-blue-800 rounded text-xs">
                    Video uploaded
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => removeUpload("referenceVideo")}
                  >
                    Remove
                  </Button>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ✅ NEW: Custom Designs Upload */}
      <Card>
        <CardContent className="p-4">
          <h3 className="font-semibold mb-3">Custom Designs Upload</h3>
          <p className="text-sm text-gray-600 mb-3">
            Upload any design files, patterns, or additional graphics
          </p>

          <Input
            type="file"
            accept="image/*,.pdf,.ai,.eps,.svg,.psd"
            onChange={(e) => handleFileUpload("customDesign", e)}
          />
          <p className="text-xs text-gray-500 mt-1">
            Images, PDF, AI, EPS, SVG, PSD files supported
          </p>

          {/* Uploaded Designs List */}
          {customization.customDesigns.length > 0 && (
            <div className="mt-3 space-y-2">
              <Label className="text-sm">Uploaded Designs:</Label>
              {customization.customDesigns.map((design, index) => (
                <div
                  key={design.id}
                  className="flex items-center justify-between p-2 border rounded"
                >
                  <div className="flex items-center gap-2">
                    {design.type.startsWith("image/") && (
                      <img
                        src={design.data}
                        alt={design.name}
                        className="w-8 h-8 object-contain"
                      />
                    )}
                    <span className="text-sm truncate">{design.name}</span>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => removeUpload("customDesign", index)}
                  >
                    Remove
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Team Settings */}
      <Card>
        <CardContent className="p-4">
          <h3 className="font-semibold mb-3">Team Settings</h3>
          <div className="space-y-3">
            <div>
              <Label className="text-sm">Team Name *</Label>
              <Input
                value={customization.teamName}
                onChange={(e) =>
                  handleCustomizationChange("teamName", e.target.value)
                }
                placeholder="Enter team name"
                className={!customization.teamName ? "border-red-300" : ""}
              />
              {!customization.teamName && (
                <p className="text-xs text-red-500 mt-1">
                  Team name is required to add to cart
                </p>
              )}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-sm">Default Player Name</Label>
                <Input
                  value={customization.defaultPlayerName}
                  onChange={(e) =>
                    handleCustomizationChange(
                      "defaultPlayerName",
                      e.target.value
                    )
                  }
                  placeholder="PLAYER"
                />
              </div>
              <div>
                <Label className="text-sm">Default Player Number</Label>
                <Input
                  value={customization.defaultPlayerNumber}
                  onChange={(e) =>
                    handleCustomizationChange(
                      "defaultPlayerNumber",
                      e.target.value.replace(/[^0-9]/g, "")
                    )
                  }
                  placeholder="10"
                  maxLength={2}
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ✅ UPDATED TeamTab Component with FONT SELECTION
function TeamTab({
  teamPlayers,
  updatePlayer,
  removePlayer,
  addPlayer,
  applyToAllPlayers,
  customization,
  availableFonts,
}) {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="font-semibold">Team Players ({teamPlayers.length})</h3>
        <div className="flex gap-2">
          <Button onClick={addPlayer} size="sm">
            <Plus className="w-4 h-4" />
          </Button>
          <Button onClick={applyToAllPlayers} variant="outline" size="sm">
            <Copy className="w-4 h-4 mr-1" />
            Apply to All
          </Button>
        </div>
      </div>

      <div className="space-y-3 max-h-96 overflow-y-auto">
        {teamPlayers.map((player) => (
          <Card key={player.id} className="border-l-2 border-l-green-500">
            <CardContent className="p-3">
              <div className="flex items-center gap-3">
                <div className="flex-1 grid grid-cols-2 gap-2">
                  <div>
                    <Label className="text-xs">Name</Label>
                    <Input
                      value={player.name}
                      onChange={(e) =>
                        updatePlayer(player.id, "name", e.target.value)
                      }
                      className="h-8 text-sm"
                      placeholder="Player name"
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Number</Label>
                    <Input
                      value={player.number}
                      onChange={(e) =>
                        updatePlayer(
                          player.id,
                          "number",
                          e.target.value.replace(/[^0-9]/g, "")
                        )
                      }
                      className="h-8 text-sm"
                      maxLength={2}
                      placeholder="10"
                    />
                  </div>

                  {/* ✅ NEW: Player-specific Font Selection */}
                  <div className="col-span-2">
                    <Label className="text-xs">Font</Label>
                    <select
                      value={player.fontFamily || customization.fontFamily}
                      onChange={(e) =>
                        updatePlayer(player.id, "fontFamily", e.target.value)
                      }
                      className="w-full p-1 border rounded text-xs"
                    >
                      {availableFonts.map((font) => (
                        <option key={font.id} value={font.family || font.id}>
                          {font.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => removePlayer(player.id)}
                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  disabled={teamPlayers.length <= 1}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {teamPlayers.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <Users className="w-12 h-12 mx-auto mb-2 opacity-50" />
          <p>No players added yet</p>
          <p className="text-sm">Add players to customize their uniforms</p>
        </div>
      )}

      {/* Quick Actions */}
      <div className="bg-blue-50 p-4 rounded-lg">
        <h4 className="font-semibold text-sm mb-2">Quick Actions</h4>
        <div className="flex gap-2 flex-wrap">
          <Button
            onClick={() => {
              const count = Math.min(5, 25 - teamPlayers.length);
              for (let i = 0; i < count; i++) addPlayer();
            }}
            size="sm"
            variant="outline"
            disabled={teamPlayers.length >= 25}
          >
            Add 5 Players
          </Button>
          <Button
            onClick={applyToAllPlayers}
            size="sm"
            variant="outline"
            disabled={teamPlayers.length === 0}
          >
            Reset All Names
          </Button>
        </div>
      </div>
    </div>
  );
}

// ✅ UPDATED ExportTab Component with WhatsApp & PDF
function ExportTab({
  teamKits,
  loadTeamKit,
  deleteTeamKit,
  exportTeamData,
  importTeamData,
  teamPlayers,
  customization,
  saveTeamKit,
  shareOnWhatsApp,
  downloadAsPDF,
}) {
  return (
    <div className="space-y-6">
      {/* Save/Load */}
      <Card>
        <CardContent className="p-4">
          <h3 className="font-semibold mb-3">Save & Load</h3>
          <div className="space-y-3">
            <Button
              onClick={saveTeamKit}
              className="w-full"
              disabled={!customization.teamName}
            >
              <Save className="w-4 h-4 mr-2" />
              Save Team Kit
            </Button>

            <div>
              <Label className="text-sm mb-2 block">Import Team Data</Label>
              <Input type="file" accept=".json" onChange={importTeamData} />
            </div>

            <Button
              onClick={exportTeamData}
              className="w-full"
              variant="outline"
              disabled={teamPlayers.length === 0}
            >
              <Download className="w-4 h-4 mr-2" />
              Export Team Data (JSON)
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* ✅ NEW: Share Options */}
      <Card>
        <CardContent className="p-4">
          <h3 className="font-semibold mb-3">Share & Export</h3>
          <div className="space-y-3">
            <Button
              onClick={shareOnWhatsApp}
              className="w-full bg-green-600 hover:bg-green-700 text-white"
              disabled={teamPlayers.length === 0}
            >
              <MessageCircle className="w-4 h-4 mr-2" />
              Share on WhatsApp
            </Button>

            <Button
              onClick={downloadAsPDF}
              className="w-full"
              variant="outline"
              disabled={teamPlayers.length === 0}
            >
              <Download className="w-4 h-4 mr-2" />
              Download as PDF
            </Button>

            <Button
              onClick={exportTeamData}
              className="w-full"
              variant="outline"
              disabled={teamPlayers.length === 0}
            >
              <Download className="w-4 h-4 mr-2" />
              Export Team Data (JSON)
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Team Summary - UPDATED with new features */}
      <Card>
        <CardContent className="p-4">
          <h3 className="font-semibold mb-3">Team Summary</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>Total Players:</span>
              <span className="font-medium">{teamPlayers.length}</span>
            </div>
            <div className="flex justify-between">
              <span>Team Name:</span>
              <span className="font-medium">
                {customization.teamName || "Not set"}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Uniform Style:</span>
              <span className="font-medium capitalize">
                {customization.style || "t-shirt"}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Font Family:</span>
              <span className="font-medium">{customization.fontFamily}</span>
            </div>
            <div className="flex justify-between">
              <span>Reflective Strips:</span>
              <span className="font-medium">
                {customization.reflectiveStrips ? "Yes" : "No"}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Custom Designs:</span>
              <span className="font-medium">
                {customization.customDesigns.length}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Reference Files:</span>
              <span className="font-medium">
                {customization.referenceImages.front ||
                customization.referenceImages.back ||
                customization.referenceVideo
                  ? "Yes"
                  : "No"}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Players with Names:</span>
              <span className="font-medium">
                {teamPlayers.filter((p) => p.name.trim()).length}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Players with Numbers:</span>
              <span className="font-medium">
                {teamPlayers.filter((p) => p.number.trim()).length}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Saved Kits */}
      <Card>
        <CardContent className="p-4">
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-semibold">Saved Team Kits</h3>
            <span className="text-sm text-gray-500">
              {teamKits.length} saved
            </span>
          </div>

          {teamKits.length > 0 ? (
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {teamKits.map((kit) => (
                <div
                  key={kit.id}
                  className="flex justify-between items-center p-3 border rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <div className="font-medium truncate">{kit.name}</div>
                    <div className="text-xs text-gray-500">
                      {kit.players.length} players •{" "}
                      {new Date(kit.timestamp).toLocaleDateString()} •{" "}
                      {kit.style}
                    </div>
                  </div>
                  <div className="flex gap-2 ml-2">
                    <Button onClick={() => loadTeamKit(kit)} size="sm">
                      Load
                    </Button>
                    <Button
                      onClick={() => deleteTeamKit(kit.id)}
                      size="sm"
                      variant="outline"
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-6 text-gray-500">
              <Save className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p>No saved team kits yet</p>
              <p className="text-sm">Save your designs from this tab</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
