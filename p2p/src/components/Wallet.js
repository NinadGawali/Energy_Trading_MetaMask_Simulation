import React, { useState, useEffect } from "react";
import {
  BrowserProvider,
  formatEther,
  parseEther,
  getAddress,
} from "ethers";

export default function Wallet() {
  const [provider, setProvider] = useState(null);
  const [account, setAccount] = useState(null);
  const [balance, setBalance] = useState("0");
  const [isConnected, setIsConnected] = useState(false);
  const [txHash, setTxHash] = useState("");
  const [networkInfo, setNetworkInfo] = useState(null);

  const [toAddress, setToAddress] = useState("");
  const [amount, setAmount] = useState("");

  const SEPOLIA_CHAIN_ID_HEX = "0xAA36A7"; // 11155111
  const SEPOLIA_CHAIN_ID_DEC = "11155111";

  const connectWallet = async () => {
    if (!window.ethereum) {
      alert("MetaMask not installed");
      return;
    }

    try {
      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });

      const acc = getAddress(accounts[0]);
      setAccount(acc);
      setIsConnected(true);

      const browserProvider = new BrowserProvider(window.ethereum);
      setProvider(browserProvider);

      const net = await browserProvider.getNetwork();
      setNetworkInfo({
        chainId: net.chainId.toString(),
        name: net.name,
      });

      fetchBalance(browserProvider, acc);
    } catch (err) {
      console.error("Error connecting wallet:", err);
      alert("Failed to connect wallet");
    }
  };

  const fetchBalance = async (prov, acc) => {
    try {
      const bal = await prov.getBalance(acc);
      setBalance(formatEther(bal));
    } catch (err) {
      console.error("Error fetching balance:", err);
    }
  };

  const switchToSepolia = async () => {
    if (!window.ethereum) {
      alert("MetaMask not installed");
      return;
    }

    try {
      // Try switching to Sepolia
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: SEPOLIA_CHAIN_ID_HEX }],
      });

      // After switching, reconnect/update state
      await connectWallet();
    } catch (switchError) {
      // 4902 = chain not added to MetaMask
      if (switchError.code === 4902) {
        try {
          await window.ethereum.request({
            method: "wallet_addEthereumChain",
            params: [
              {
                chainId: SEPOLIA_CHAIN_ID_HEX,
                chainName: "Sepolia",
                nativeCurrency: {
                  name: "SepoliaETH",
                  symbol: "SEP", // symbol is just a label
                  decimals: 18,
                },
                rpcUrls: ["https://rpc.sepolia.org"],
                blockExplorerUrls: ["https://sepolia.etherscan.io"],
              },
            ],
          });

          // After adding, try connecting again
          await connectWallet();
        } catch (addError) {
          console.error("Failed to add Sepolia network:", addError);
          alert("Could not add Sepolia network to MetaMask.");
        }
      } else {
        console.error("Failed to switch network:", switchError);
        alert("Could not switch to Sepolia. Please switch in MetaMask manually.");
      }
    }
  };

  const sendTransaction = async () => {
    if (!provider || !account) return alert("Connect wallet first!");
    if (!toAddress) return alert("Enter recipient address");
    if (!amount || Number(amount) <= 0) return alert("Enter valid amount");

    // Guard: only allow on Sepolia
    if (networkInfo && networkInfo.chainId !== SEPOLIA_CHAIN_ID_DEC) {
      alert("Please switch MetaMask to Sepolia Testnet before sending.");
      return;
    }

    try {
      const signer = await provider.getSigner();

      const tx = await signer.sendTransaction({
        to: getAddress(toAddress),
        value: parseEther(amount),
      });

      setTxHash(tx.hash);
      await tx.wait();
      alert("Transaction Confirmed!");

      fetchBalance(provider, account);
    } catch (err) {
      console.error("Transaction failed:", err);
      alert("Transaction failed! Check console for details.");
    }
  };

  useEffect(() => {
    if (!window.ethereum) return;

    const handleAccountsChanged = () => {
      window.location.reload();
    };

    const handleChainChanged = () => {
      window.location.reload();
    };

    window.ethereum.on("accountsChanged", handleAccountsChanged);
    window.ethereum.on("chainChanged", handleChainChanged);

    return () => {
      if (!window.ethereum) return;
      window.ethereum.removeListener("accountsChanged", handleAccountsChanged);
      window.ethereum.removeListener("chainChanged", handleChainChanged);
    };
  }, []);

  const isWrongNetwork =
    networkInfo && networkInfo.chainId !== SEPOLIA_CHAIN_ID_DEC;

  return (
    <div style={{ padding: 20 }}>
      <h2>Sepolia ETH Transaction Tester</h2>

      {!isConnected ? (
        <button onClick={connectWallet}>Connect MetaMask</button>
      ) : (
        <>
          <p>
            <strong>Account:</strong> {account}
          </p>
          <p>
            <strong>Balance:</strong> {balance} SepoliaETH
          </p>

          {networkInfo && (
            <p>
              <strong>Network:</strong> {networkInfo.name} (chainId:{" "}
              {networkInfo.chainId})
            </p>
          )}

          {isWrongNetwork && (
            <div style={{ color: "red", marginBottom: 10 }}>
              <p>
                ⚠️ Wrong network. Please switch MetaMask to <b>Sepolia</b> Testnet.
              </p>
              <button onClick={switchToSepolia}>
                Switch to Sepolia in MetaMask
              </button>
            </div>
          )}

          <h3>Send SepoliaETH</h3>
          <input
            type="text"
            placeholder="Recipient wallet (Account 2)"
            style={{ width: "100%", marginBottom: 10 }}
            value={toAddress}
            onChange={(e) => setToAddress(e.target.value)}
          />
          <input
            type="number"
            placeholder="Amount in SepoliaETH"
            style={{ width: "100%", marginBottom: 10 }}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
          <button onClick={sendTransaction} disabled={isWrongNetwork}>
            Send
          </button>

          {txHash && (
            <p style={{ marginTop: 15, wordBreak: "break-all" }}>
              <strong>Last Tx Hash:</strong>{" "}
              {networkInfo && networkInfo.chainId === SEPOLIA_CHAIN_ID_DEC ? (
                <a
                  href={`https://sepolia.etherscan.io/tx/${txHash}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  {txHash}
                </a>
              ) : (
                txHash
              )}
            </p>
          )}
        </>
      )}
    </div>
  );
}
