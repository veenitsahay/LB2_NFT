pragma solidity ^0.8.28;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract LongNeckBalloonNFT is ERC721URIStorage, Ownable {
    uint256 public mintPrice = 0.01 ether;
    uint256 private _tokenIdCounter;

    struct Balloon {
        string color;
        string size;
        uint256 neckLength;
        bool hasStripe;
        uint256 altitude;
        uint256 rarity;
    }

    mapping(uint256 => Balloon) public balloons;

    constructor() ERC721("LongNeckBalloonNFT", "LNB") Ownable(msg.sender) {}

    function mintBalloon(
        address to,
        string memory uri,
        string memory color,
        string memory size,
        uint256 neckLength,
        bool hasStripe,
        uint256 altitude,
        uint256 rarity
    ) external payable returns (uint256) {
        require(msg.value >= mintPrice, "Insufficient ETH");

        uint256 tokenId = _tokenIdCounter++;
        _safeMint(to, tokenId);
        _setTokenURI(tokenId, uri);

        balloons[tokenId] = Balloon(color, size, neckLength, hasStripe, altitude, rarity);
        return tokenId;
    }

    function setMintPrice(uint256 _price) external onlyOwner {
        mintPrice = _price;
    }

    function withdraw() external onlyOwner {
        payable(owner()).transfer(address(this).balance);
    }
}