const hre = require("hardhat");

async function mintBlueBalloon() {
  console.log("Minting Blue Cosmos Balloon NFT...\n");

  // Contract address - update this after deployment
  const CONTRACT_ADDRESS = "0x7354E192a6D8f98d2070c0e887a83483F181C317";
  
  const code = await hre.ethers.provider.getCode(CONTRACT_ADDRESS);

  if (code === "0x") {
    throw new Error("No contract at this address : "+ CONTRACT_ADDRESS);
  }

  console.log("✅ Contract exists, bytecode length:", code.length);

  // Get signer
  const [signer] = await hre.ethers.getSigners();
  console.log("Minting with account:", signer.address);
  
  // Get contract instance
  const contract = await hre.ethers.getContractAt("LongNeckBalloonNFT", CONTRACT_ADDRESS, signer);
  
  // Blue Balloon attributes
  const balloonData = {
    to: signer.address,
    uri: "ipfs://bafkreiblky56jpua5wuyoqeoxikyqvyqi6idn3yx4r4hotgnrwfb2idutq", // Update with your IPFS hash
    color: "Electric Blue",
    size: "Large",
    neckLength: 90,  // 90cm - Epic tier!
    hasStripe: false,
    altitude: 750,   // 750 meters
    rarity: 4        // 4 = Epic (1-5 scale)
  };
  
  console.log("  Balloon Configuration:");
  console.log("- Color:", balloonData.color);
  console.log("- Neck Length:", balloonData.neckLength + "cm");
  console.log("- Rarity: Epic");
  console.log("- Altitude:", balloonData.altitude + "m");
  console.log("- Has Stripe:", balloonData.hasStripe);
  
  // Check mint price
  const mintPrice = await contract.mintPrice();
  console.log("\nMint Price:", hre.ethers.formatEther(mintPrice), "ETH");
  
  // Mint the balloon
  console.log("\nMinting...");
  const tx = await contract.mintBalloon(
    balloonData.to,
    balloonData.uri,
    balloonData.color,
    balloonData.size,
    balloonData.neckLength,
    balloonData.hasStripe,
    balloonData.altitude,
    balloonData.rarity,
    { value: mintPrice }
  );
  
  console.log("Transaction hash:", tx.hash);
  console.log("Waiting for confirmation...");
  
  const receipt = await tx.wait();
  console.log("✅ Blue Balloon minted successfully!");
  console.log("Gas used:", receipt.gasUsed.toString());
  
  // Get the token ID from the event
  const event = receipt.logs.find(log => {
    try {
      const parsedLog = contract.interface.parseLog(log);
      return parsedLog.name === "BalloonMinted";
    } catch {
      return false;
    }
  });
  
  if (event) {
    const parsedEvent = contract.interface.parseLog(event);
    const tokenId = parsedEvent.args[0];
    console.log("\n🎈 Token ID:", tokenId.toString());
    console.log("\nView on OpenSea:");
    
    if (hre.network.name === "mainnet") {
      console.log(`https://opensea.io/assets/ethereum/${CONTRACT_ADDRESS}/${tokenId}`);
    } else if (hre.network.name === "sepolia") {
      console.log(`https://testnets.opensea.io/assets/sepolia/${CONTRACT_ADDRESS}/${tokenId}`);
    }
  }
  
  // Check if it's the new longest neck
  const [recordTokenId, recordLength] = await contract.getLongestNeckRecord();
  if (recordLength.toString() === balloonData.neckLength.toString()) {
    console.log("\n🏆 NEW RECORD! This balloon has the longest neck in the collection!");
  }
  
  console.log("\n✨ Minting complete!");
}

async function main() {
  try {
    await mintBlueBalloon();
  } catch (error) {
    console.error("\n❌ Error:", error.message);
    process.exit(1);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
