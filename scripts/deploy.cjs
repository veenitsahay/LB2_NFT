const hre = require("hardhat");

async function main() {
  const LongNeckBalloonNFT = await hre.ethers.getContractFactory("LongNeckBalloonNFT");
  const contract = await LongNeckBalloonNFT.deploy();
  await contract.waitForDeployment();

  console.log("✅ Contract deployed to:", await contract.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});