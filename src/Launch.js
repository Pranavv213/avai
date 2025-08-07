import { useState } from 'react';
import { ethers } from 'ethers';
import { FACTORY_ADDRESS, FACTORY_ABI } from './config';
import { PAIR_ABI } from './config2';

function TokenDeployer() {
  const [prompt, setPrompt] = useState('');
  const [tokenData, setTokenData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [steps, setSteps] = useState([
    { id: 1, name: 'Connect Wallet', status: 'pending' },
    { id: 2, name: 'Configure Token', status: 'pending' },
    { id: 3, name: 'Deploy Contract', status: 'pending' },
    { id: 4, name: 'Create Pair', status: 'pending' },
    { id: 5, name: 'Approve Tokens', status: 'pending' },
    { id: 6, name: 'Add Liquidity', status: 'pending' },
    { id: 7, name: 'Completed', status: 'pending' },
  ]);
  const [error, setError] = useState('');
  const [walletConnected, setWalletConnected] = useState(false);
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [txHash, setTxHash] = useState('');
  const [contractAddress, setContractAddress] = useState('');
  const [pairAddress, setPairAddress] = useState('');
 
  const styles = `
  .token-deployer-container {
    min-height: 100vh;
    background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
    color: #ffffff;
    padding: 20px;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  }
  
  .token-deployer-content {
    max-width: 900px;
    margin: 0 auto;
  }
  
  .deployer-header {
    text-align: center;
    margin-bottom: 40px;
  }
  
  .deployer-header h1 {
    font-size: 2.5rem;
    font-weight: 700;
    background: linear-gradient(90deg, #4facfe 0%, #00f2fe 100%);
    -webkit-background-clip: text;
    background-clip: text;
    -webkit-text-fill-color: transparent;
    margin-bottom: 10px;
  }
  
  .deployer-header p {
    color: #a1a1aa;
    font-size: 1.1rem;
  }
  
  .card {
    background: rgba(30, 41, 59, 0.7);
    border-radius: 12px;
    padding: 24px;
    margin-bottom: 24px;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    border: 1px solid rgba(255, 255, 255, 0.05);
  }
  
  .wallet-connect-btn {
    width: 100%;
    padding: 14px 20px;
    background: linear-gradient(90deg, #3b82f6 0%, #6366f1 100%);
    color: white;
    border: none;
    border-radius: 8px;
    font-weight: 500;
    font-size: 1rem;
    cursor: pointer;
    transition: all 0.2s ease;
  }
  
  .wallet-connect-btn:hover {
    background: linear-gradient(90deg, #3b82f6 0%, #6366f1 100%);
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
  }
  
  .wallet-connected {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    color: #34d399;
    font-weight: 500;
  }
  
  .token-textarea {
    width: 100%;
    background: rgba(15, 23, 42, 0.7);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 8px;
    padding: 16px;
    margin-bottom: 24px;
    color: #e2e8f0;
    font-size: 1rem;
    min-height: 150px;
    resize: vertical;
  }
  
  .token-textarea:focus {
    outline: none;
    border-color: #3b82f6;
    box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.3);
  }
  
  .deploy-btn {
    padding: 14px 32px;
    background: linear-gradient(90deg, #8b5cf6 0%, #ec4899 100%);
    color: white;
    border: none;
    border-radius: 8px;
    font-weight: 500;
    font-size: 1rem;
    cursor: pointer;
    transition: all 0.2s ease;
    display: block;
    margin: 0 auto;
  }
  
  .deploy-btn:hover {
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(139, 92, 246, 0.3);
  }
  
  .deploy-btn:disabled {
    background: #4b5563;
    cursor: not-allowed;
    transform: none;
    box-shadow: none;
  }
  
  .error-message {
    background: rgba(220, 38, 38, 0.15);
    border: 1px solid rgba(220, 38, 38, 0.5);
    border-radius: 8px;
    padding: 16px;
    margin-bottom: 24px;
    display: flex;
    align-items: flex-start;
    gap: 12px;
  }
  
  .error-icon {
    flex-shrink: 0;
  }
  
  .error-content h3 {
    font-weight: 500;
    color: #fca5a5;
    margin-bottom: 4px;
  }
  
  .error-content p {
    color: #fecaca;
  }
  
  .token-details-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
    gap: 16px;
  }
  
  .token-detail-card {
    background: rgba(15, 23, 42, 0.5);
    padding: 16px;
    border-radius: 8px;
  }
  
  .token-detail-label {
    font-size: 0.875rem;
    color: #94a3b8;
    margin-bottom: 8px;
  }
  
  .token-detail-value {
    font-size: 1.125rem;
    font-weight: 500;
  }
  
  .transaction-link {
    color: #93c5fd;
    text-decoration: underline;
    word-break: break-all;
  }
  
  .transaction-link:hover {
    color: #bfdbfe;
  }
  
  .section-title {
    font-size: 1.25rem;
    font-weight: 600;
    color: #60a5fa;
    margin-bottom: 16px;
  }
  
  /* Progress Steps */
  .steps-container {
    margin: 2rem 0;
  }
  
  .steps {
    display: flex;
    justify-content: space-between;
    position: relative;
    margin-bottom: 2rem;
  }
  
  .steps::before {
    content: '';
    position: absolute;
    top: 50%;
    left: 0;
    right: 0;
    height: 2px;
    background: rgba(255, 255, 255, 0.1);
    transform: translateY(-50%);
    z-index: 1;
  }
  
  .progress-line {
    position: absolute;
    top: 50%;
    left: 0;
    height: 2px;
    background: #3b82f6;
    transform: translateY(-50%);
    z-index: 2;
    transition: width 0.3s ease;
  }
  
  .step {
    position: relative;
    z-index: 3;
    display: flex;
    flex-direction: column;
    align-items: center;
  }
  
  .step-number {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: rgba(30, 41, 59, 0.8);
    border: 2px solid rgba(255, 255, 255, 0.1);
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 8px;
    transition: all 0.3s ease;
  }
  
  .step.active .step-number {
    border-color: #3b82f6;
    background: rgba(59, 130, 246, 0.2);
  }
  
  .step.completed .step-number {
    background: #10b981;
    border-color: #10b981;
  }
  
  .step.failed .step-number {
    background: #ef4444;
    border-color: #ef4444;
  }
  
  .step-icon {
    font-size: 1.2rem;
  }
  
  .step-name {
    font-size: 0.875rem;
    color: #94a3b8;
    text-align: center;
    max-width: 100px;
  }
  
  .step.active .step-name {
    color: #3b82f6;
  }
  
  .step.completed .step-name {
    color: #10b981;
  }
  
  .step.failed .step-name {
    color: #ef4444;
  }
  
  .status-message {
    text-align: center;
    margin: 1rem 0;
    font-size: 1rem;
    color: #a1a1aa;
    min-height: 24px;
  }
  
  .status-message.active {
    color: #3b82f6;
  }
  
  .status-message.completed {
    color: #10b981;
  }
  
  .status-message.failed {
    color: #ef4444;
  }
  
  /* Loading spinner */
  .spinner {
    width: 24px;
    height: 24px;
    border: 3px solid rgba(255, 255, 255, 0.1);
    border-radius: 50%;
    border-top-color: #3b82f6;
    animation: spin 1s ease-in-out infinite;
    display: inline-block;
    vertical-align: middle;
    margin-right: 8px;
  }
  
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
  
  /* Transaction details */
  .transaction-details {
    margin-top: 1.5rem;
  }
  
  .transaction-detail {
    display: flex;
    margin-bottom: 0.75rem;
  }
  
  .transaction-label {
    width: 120px;
    color: #94a3b8;
  }
  
  .transaction-value {
    flex: 1;
    word-break: break-all;
  }
  `;

  const contractABI = [
    {
      "inputs": [
        {
          "internalType": "string",
          "name": "name_",
          "type": "string"
        },
        {
          "internalType": "string",
          "name": "symbol_",
          "type": "string"
        },
        {
          "internalType": "address",
          "name": "initialOwner",
          "type": "address"
        },
        {
          "internalType": "uint256",
          "name": "premintAmount",
          "type": "uint256"
        }
      ],
      "stateMutability": "nonpayable",
      "type": "constructor"
    },
    {
      "inputs": [
        {
          "internalType": "address",
          "name": "spender",
          "type": "address"
        },
        {
          "internalType": "uint256",
          "name": "allowance",
          "type": "uint256"
        },
        {
          "internalType": "uint256",
          "name": "needed",
          "type": "uint256"
        }
      ],
      "name": "ERC20InsufficientAllowance",
      "type": "error"
    },
    {
      "inputs": [
        {
          "internalType": "address",
          "name": "sender",
          "type": "address"
        },
        {
          "internalType": "uint256",
          "name": "balance",
          "type": "uint256"
        },
        {
          "internalType": "uint256",
          "name": "needed",
          "type": "uint256"
        }
      ],
      "name": "ERC20InsufficientBalance",
      "type": "error"
    },
    {
      "inputs": [
        {
          "internalType": "address",
          "name": "approver",
          "type": "address"
        }
      ],
      "name": "ERC20InvalidApprover",
      "type": "error"
    },
    {
      "inputs": [
        {
          "internalType": "address",
          "name": "receiver",
          "type": "address"
        }
      ],
      "name": "ERC20InvalidReceiver",
      "type": "error"
    },
    {
      "inputs": [
        {
          "internalType": "address",
          "name": "sender",
          "type": "address"
        }
      ],
      "name": "ERC20InvalidSender",
      "type": "error"
    },
    {
      "inputs": [
        {
          "internalType": "address",
          "name": "spender",
          "type": "address"
        }
      ],
      "name": "ERC20InvalidSpender",
      "type": "error"
    },
    {
      "inputs": [
        {
          "internalType": "address",
          "name": "owner",
          "type": "address"
        }
      ],
      "name": "OwnableInvalidOwner",
      "type": "error"
    },
    {
      "inputs": [
        {
          "internalType": "address",
          "name": "account",
          "type": "address"
        }
      ],
      "name": "OwnableUnauthorizedAccount",
      "type": "error"
    },
    {
      "anonymous": false,
      "inputs": [
        {
          "indexed": true,
          "internalType": "address",
          "name": "owner",
          "type": "address"
        },
        {
          "indexed": true,
          "internalType": "address",
          "name": "spender",
          "type": "address"
        },
        {
          "indexed": false,
          "internalType": "uint256",
          "name": "value",
          "type": "uint256"
        }
      ],
      "name": "Approval",
      "type": "event"
    },
    {
      "anonymous": false,
      "inputs": [
        {
          "indexed": true,
          "internalType": "address",
          "name": "previousOwner",
          "type": "address"
        },
        {
          "indexed": true,
          "internalType": "address",
          "name": "newOwner",
          "type": "address"
        }
      ],
      "name": "OwnershipTransferred",
      "type": "event"
    },
    {
      "anonymous": false,
      "inputs": [
        {
          "indexed": true,
          "internalType": "address",
          "name": "from",
          "type": "address"
        },
        {
          "indexed": true,
          "internalType": "address",
          "name": "to",
          "type": "address"
        },
        {
          "indexed": false,
          "internalType": "uint256",
          "name": "value",
          "type": "uint256"
        }
      ],
      "name": "Transfer",
      "type": "event"
    },
    {
      "inputs": [
        {
          "internalType": "address",
          "name": "owner",
          "type": "address"
        },
        {
          "internalType": "address",
          "name": "spender",
          "type": "address"
        }
      ],
      "name": "allowance",
      "outputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "address",
          "name": "spender",
          "type": "address"
        },
        {
          "internalType": "uint256",
          "name": "value",
          "type": "uint256"
        }
      ],
      "name": "approve",
      "outputs": [
        {
          "internalType": "bool",
          "name": "",
          "type": "bool"
        }
      ],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "address",
          "name": "account",
          "type": "address"
        }
      ],
      "name": "balanceOf",
      "outputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "uint256",
          "name": "value",
          "type": "uint256"
        }
      ],
      "name": "burn",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "address",
          "name": "account",
          "type": "address"
        },
        {
          "internalType": "uint256",
          "name": "value",
          "type": "uint256"
        }
      ],
      "name": "burnFrom",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "decimals",
      "outputs": [
        {
          "internalType": "uint8",
          "name": "",
          "type": "uint8"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "address",
          "name": "to",
          "type": "address"
        },
        {
          "internalType": "uint256",
          "name": "amount",
          "type": "uint256"
        }
      ],
      "name": "mint",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "name",
      "outputs": [
        {
          "internalType": "string",
          "name": "",
          "type": "string"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "owner",
      "outputs": [
        {
          "internalType": "address",
          "name": "",
          "type": "address"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "renounceOwnership",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "symbol",
      "outputs": [
        {
          "internalType": "string",
          "name": "",
          "type": "string"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "totalSupply",
      "outputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "address",
          "name": "to",
          "type": "address"
        },
        {
          "internalType": "uint256",
          "name": "value",
          "type": "uint256"
        }
      ],
      "name": "transfer",
      "outputs": [
        {
          "internalType": "bool",
          "name": "",
          "type": "bool"
        }
      ],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "address",
          "name": "from",
          "type": "address"
        },
        {
          "internalType": "address",
          "name": "to",
          "type": "address"
        },
        {
          "internalType": "uint256",
          "name": "value",
          "type": "uint256"
        }
      ],
      "name": "transferFrom",
      "outputs": [
        {
          "internalType": "bool",
          "name": "",
          "type": "bool"
        }
      ],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "address",
          "name": "newOwner",
          "type": "address"
        }
      ],
      "name": "transferOwnership",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    }
  ];

  const contractBytecode = "608060405234801561000f575f5ffd5b50604051611cef380380611cef83398181016040528101906100319190610633565b818484816003908161004391906108d6565b50806004908161005391906108d6565b5050505f73ffffffffffffffffffffffffffffffffffffffff168173ffffffffffffffffffffffffffffffffffffffff16036100c6575f6040517f1e4fbdf70000000000000000000000000000000000000000000000000000000081526004016100bd91906109b4565b60405180910390fd5b6100d5816100f860201b60201c565b505f8111156100ef576100ee82826101bb60201b60201c565b5b50505050610a8a565b5f60055f9054906101000a900473ffffffffffffffffffffffffffffffffffffffff1690508160055f6101000a81548173ffffffffffffffffffffffffffffffffffffffff021916908373ffffffffffffffffffffffffffffffffffffffff1602179055508173ffffffffffffffffffffffffffffffffffffffff168173ffffffffffffffffffffffffffffffffffffffff167f8be0079c531659141344cd1fd0a4f28419497f9722a3daafe3b4186f6b6457e060405160405180910390a35050565b5f73ffffffffffffffffffffffffffffffffffffffff168273ffffffffffffffffffffffffffffffffffffffff160361022b575f6040517fec442f0500000000000000000000000000000000000000000000000000000000815260040161022291906109b4565b60405180910390fd5b61023c5f838361024060201b60201c565b5050565b5f73ffffffffffffffffffffffffffffffffffffffff168373ffffffffffffffffffffffffffffffffffffffff1603610290578060025f82825461028491906109fa565b9250508190555061035e565b5f5f5f8573ffffffffffffffffffffffffffffffffffffffff1673ffffffffffffffffffffffffffffffffffffffff1681526020019081526020015f2054905081811015610319578381836040517fe450d38c00000000000000000000000000000000000000000000000000000000815260040161031093929190610a3c565b60405180910390fd5b8181035f5f8673ffffffffffffffffffffffffffffffffffffffff1673ffffffffffffffffffffffffffffffffffffffff1681526020019081526020015f2081905550505b5f73ffffffffffffffffffffffffffffffffffffffff168273ffffffffffffffffffffffffffffffffffffffff16036103a5578060025f82825403925050819055506103ef565b805f5f8473ffffffffffffffffffffffffffffffffffffffff1673ffffffffffffffffffffffffffffffffffffffff1681526020019081526020015f205f82825401925050819055505b8173ffffffffffffffffffffffffffffffffffffffff168373ffffffffffffffffffffffffffffffffffffffff167fddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef8360405161044c9190610a71565b60405180910390a3505050565b5f604051905090565b5f5ffd5b5f5ffd5b5f5ffd5b5f5ffd5b5f601f19601f8301169050919050565b7f4e487b71000000000000000000000000000000000000000000000000000000005f52604160045260245ffd5b6104b882610472565b810181811067ffffffffffffffff821117156104d7576104d6610482565b5b80604052505050565b5f6104e9610459565b90506104f582826104af565b919050565b5f67ffffffffffffffff82111561051457610513610482565b5b61051d82610472565b9050602081019050919050565b8281835e5f83830152505050565b5f61054a610545846104fa565b6104e0565b9050828152602081018484840111156105665761056561046e565b5b61057184828561052a565b509392505050565b5f82601f83011261058d5761058c61046a565b5b815161059d848260208601610538565b91505092915050565b5f73ffffffffffffffffffffffffffffffffffffffff82169050919050565b5f6105cf826105a6565b9050919050565b6105df816105c5565b81146105e9575f5ffd5b50565b5f815190506105fa816105d6565b92915050565b5f819050919050565b61061281610600565b811461061c575f5ffd5b50565b5f8151905061062d81610609565b92915050565b5f5f5f5f6080858703121561064b5761064a610462565b5b5f85015167ffffffffffffffff81111561066857610667610466565b5b61067487828801610579565b945050602085015167ffffffffffffffff81111561069557610694610466565b5b6106a187828801610579565b93505060406106b2878288016105ec565b92505060606106c38782880161061f565b91505092959194509250565b5f81519050919050565b7f4e487b71000000000000000000000000000000000000000000000000000000005f52602260045260245ffd5b5f600282049050600182168061071d57607f821691505b6020821081036107305761072f6106d9565b5b50919050565b5f819050815f5260205f209050919050565b5f6020601f8301049050919050565b5f82821b905092915050565b5f600883026107927fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff82610757565b61079c8683610757565b95508019841693508086168417925050509392505050565b5f819050919050565b5f6107d76107d26107cd84610600565b6107b4565b610600565b9050919050565b5f819050919050565b6107f0836107bd565b6108046107fc826107de565b848454610763565b825550505050565b5f5f905090565b61081b61080c565b6108268184846107e7565b505050565b5b818110156108495761083e5f82610813565b60018101905061082c565b5050565b601f82111561088e5761085f81610736565b61086884610748565b81016020851015610877578190505b61088b61088385610748565b83018261082b565b50505b505050565b5f82821c905092915050565b5f6108ae5f1984600802610893565b1980831691505092915050565b5f6108c6838361089f565b9150826002028217905092915050565b6108df826106cf565b67ffffffffffffffff8111156108f8576108f7610482565b5b6109028254610706565b61090d82828561084d565b5f60209050601f83116001811461093e575f841561092c578287015190505b61093685826108bb565b86555061099d565b601f19841661094c86610736565b5f5b828110156109735784890151825560018201915060208501945060208101905061094e565b86831015610990578489015161098c601f89168261089f565b8355505b6001600288020188555050505b505050505050565b6109ae816105c5565b82525050565b5f6020820190506109c75f8301846109a5565b92915050565b7f4e487b71000000000000000000000000000000000000000000000000000000005f52601160045260245ffd5b5f610a0482610600565b9150610a0f83610600565b9250828201905080821115610a2757610a266109cd565b5b92915050565b610a3681610600565b82525050565b5f606082019050610a4f5f8301866109a5565b610a5c6020830185610a2d565b610a696040830184610a2d565b949350505050565b5f602082019050610a845f830184610a2d565b92915050565b7f4e487b71000000000000000000000000000000000000000000000000000000005f52603260045260245ffd5b7f4e487b71000000000000000000000000000000000000000000000000000000005f52603160045260245ffd";

  // Update step status
  const updateStepStatus = (stepId, status) => {
    setSteps(prevSteps => 
      prevSteps.map(step => 
        step.id === stepId ? { ...step, status } : step
      )
    );
  };

  // Connect to MetaMask
  const connectWallet = async () => {
    try {
      if (!window.ethereum) {
        throw new Error('Please install MetaMask');
      }

      setCurrentStep(1);
      updateStepStatus(1, 'in-progress');
      
      const web3Provider = new ethers.providers.Web3Provider(window.ethereum);
      const accounts = await web3Provider.listAccounts();
      
      if (accounts.length === 0) {
        await window.ethereum.request({ method: 'eth_requestAccounts' });
      }

      setProvider(web3Provider);
      setSigner(web3Provider.getSigner());
      setWalletConnected(true);
      
      updateStepStatus(1, 'completed');
      setCurrentStep(2);
    } catch (err) {
      updateStepStatus(1, 'failed');
      setError(err.message);
    }
  };

  // Extract token parameters
  const extractTokenParams = async () => {
    if (!prompt.trim()) {
      setError('Please enter a prompt');
      return;
    }

    setLoading(true);
    setError('');
    setTokenData(null);
    setCurrentStep(2);
    updateStepStatus(2, 'in-progress');

    try {
      const response = await fetch(
        `http://localhost:8000/extract-token?prompt=${encodeURIComponent(prompt)}`
      );
      
      if (!response.ok) throw new Error(`Server error: ${response.status}`);

      const rawString = await response.text();
      const jsonString = rawString
        .replace(/```json/g, '')
        .replace(/```/g, '')
        .trim();

      const parsedData = JSON.parse(jsonString);
      
      if (parsedData.blockchain.toLowerCase() !== 'avalanche') {
        throw new Error('Only Avalanche blockchain is supported');
      }

      const tokenParams = {
        name: parsedData.name,
        symbol: parsedData.symbol,
        totalSupply: parsedData.total_supply,
        premintAmount: parsedData.premint_amount,
        baseToken: parsedData.baseToken,
        tokenAmount: parsedData.tokenAmount,
        baseTokenAmount: parsedData.baseTokenAmount,
      };

      setTokenData(tokenParams);
      updateStepStatus(2, 'completed');
      setCurrentStep(3);
      
      // Proceed to deploy token
      await deployToken(tokenParams);
    } catch (err) {
      updateStepStatus(2, 'failed');
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Deploy ERC20 Token
  const deployToken = async (tokenData) => {
    if (!walletConnected || !tokenData) return;

    setLoading(true);
    setError('');
    setTxHash('');
    setContractAddress('');
    setCurrentStep(3);
    updateStepStatus(3, 'in-progress');

    try {
      let factory = new ethers.ContractFactory(
        contractABI,
        contractBytecode,
        signer
      );

      const decimals = 18;
      const premintWei = ethers.utils.parseUnits(
        tokenData.premintAmount.toString(),
        decimals
      );

      const contract = await factory.deploy(
        tokenData.name,
        tokenData.symbol,
        await signer.getAddress(),
        premintWei
      );

      // Set transaction hash
      setTxHash(contract.deployTransaction.hash);
      
      await contract.deployed();
      setContractAddress(contract.address);
      updateStepStatus(3, 'completed');
      setCurrentStep(4);
      
      // Proceed to create pair
      await createPair(contract.address);
    } catch (err) {
      updateStepStatus(3, 'failed');
      setError(err.message);
      console.error('Deployment error:', err);
    } finally {
      setLoading(false);
    }
  };

  // Create Pair
  const createPair = async (tokenAddress) => {
    try {
      updateStepStatus(4, 'in-progress');
      
      const factory = new ethers.Contract(FACTORY_ADDRESS, FACTORY_ABI, signer);
      const tx = await factory.createPair(tokenAddress, "0x58bbB0DA5A3eF91C1Fe0ea67aF04f1455a115cF0");
      await tx.wait();
     
      const pairAddress = await factory.getPair(tokenAddress, "0x58bbB0DA5A3eF91C1Fe0ea67aF04f1455a115cF0");
      setPairAddress(pairAddress);
      updateStepStatus(4, 'completed');
      setCurrentStep(5);
      
      // Proceed to approve tokens
      await approveTokens(tokenAddress, pairAddress);
    } catch (err) {
      updateStepStatus(4, 'failed');
      setError(err.message);
    }
  };

  // Approve Tokens
  const approveTokens = async (tokenAddress, pairAddress) => {
    try {
      updateStepStatus(5, 'in-progress');
      
      // Approve WAVAX
      const wavaxContract = new ethers.Contract(
        "0x58bbB0DA5A3eF91C1Fe0ea67aF04f1455a115cF0", 
        contractABI, 
        signer
      );
      
      const tx1 = await wavaxContract.approve(
        pairAddress,
        ethers.constants.MaxUint256
      );
      await tx1.wait();
      
      // Approve Token
      const tokenContract = new ethers.Contract(
        tokenAddress, 
        contractABI, 
        signer
      );
      
      const tx2 = await tokenContract.approve(
        pairAddress,
        ethers.constants.MaxUint256
      );
      await tx2.wait();
      
      updateStepStatus(5, 'completed');
      setCurrentStep(6);
      
      // Proceed to add liquidity
      await addLiquidity(tokenAddress, pairAddress);
    } catch (err) {
      updateStepStatus(5, 'failed');
      setError(err.message);
    }
  };

  // Add Liquidity
  const addLiquidity = async (tokenAddress, pairAddress) => {
    try {
      updateStepStatus(6, 'in-progress');
      
      const pairContract = new ethers.Contract(
        pairAddress, 
        PAIR_ABI, 
        signer
      );
      
      const tx3 = await pairContract.addLiquidity(
        tokenData.tokenAmount,
        tokenData.baseTokenAmount
      );
      await tx3.wait();
      
      updateStepStatus(6, 'completed');
      setCurrentStep(7);
      updateStepStatus(7, 'completed');
    } catch (err) {
      updateStepStatus(6, 'failed');
      setError(err.message);
    }
  };

  // Get step status class
  const getStepStatusClass = (step) => {
    if (step.id < currentStep) return 'completed';
    if (step.id === currentStep) return steps.find(s => s.id === step.id)?.status === 'failed' ? 'failed' : 'active';
    return '';
  };

  // Get status message based on current step
  const getStatusMessage = () => {
    const currentStepData = steps.find(step => step.id === currentStep);
    if (!currentStepData) return '';
    
    const messages = {
      1: 'Connecting to MetaMask...',
      2: 'Configuring token details...',
      3: 'Deploying token contract...',
      4: 'Creating trading pair...',
      5: 'Approving tokens for liquidity...',
      6: 'Adding liquidity to the pool...',
      7: 'Token deployment completed successfully!',
    };
    
    const status = currentStepData.status === 'failed' ? 'failed' : 
                  currentStepData.status === 'completed' ? 'completed' : 'active';
    
    return (
      <div className={`status-message ${status}`}>
        {currentStepData.status === 'in-progress' && <span className="spinner"></span>}
        {messages[currentStep]}
      </div>
    );
  };

  return (
    <div className="token-deployer-container">
      <style>{styles}</style>
      <div className="token-deployer-content">
        {/* Header */}
        <header className="deployer-header">
          <h1>Token Deployment Portal</h1>
          <p>Deploy your custom ERC20 token and liquidity pool on Avalanche</p>
        </header>

       

        {/* Wallet Connection */}
        <div className="card">
          {!walletConnected ? (
            <button 
              onClick={connectWallet}
              className="wallet-connect-btn"
            >
              Connect MetaMask Wallet
            </button>
          ) : (
            <div className="wallet-connected">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                <polyline points="22 4 12 14.01 9 11.01"></polyline>
              </svg>
              <span>Wallet Connected</span>
            </div>
          )}
        </div>

        {/* Token Creation Form */}
        {currentStep < 7 && (
          <div className="card">
            <h2 className="section-title">Token Configuration</h2>
            
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe your token (e.g., 'Create token called MoonDust with symbol MDT, 1B total supply, 100M premint on Avalanche')"
              className="token-textarea"
              disabled={currentStep > 2}
            />
            
            <button 
              onClick={extractTokenParams}
              disabled={!walletConnected || currentStep !== 2}
              className="deploy-btn"
            >
              {loading ? (
                <>
                  <span className="spinner"></span>
                  {currentStep === 2 ? 'Configuring...' : 
                   currentStep === 3 ? 'Deploying...' :
                   currentStep === 4 ? 'Creating Pair...' :
                   currentStep === 5 ? 'Approving...' :
                   currentStep === 6 ? 'Adding Liquidity...' : 'Launch'}
                </>
              ) : 'Launch'}
            </button>
          </div>
        )}

        {/* Error Display */}
        {error && (
          <div className="error-message">
            <div className="error-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="12"></line>
                <line x1="12" y1="16" x2="12.01" y2="16"></line>
              </svg>
            </div>
            <div className="error-content">
              <h3>Error</h3>
              <p>{error}</p>
            </div>
          </div>
        )}

         {/* Progress Steps */}
         <div className="card">
          <h2 className="section-title">Deployment Progress</h2>
          
          <div className="steps-container">
            <div className="steps">
              <div className="progress-line" style={{ 
                width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` 
              }}></div>
              
              {steps.map(step => (
                <div key={step.id} className={`step ${getStepStatusClass(step)}`}>
                  <div className="step-number">
                    {step.status === 'completed' ? (
                      <svg className="step-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                        <polyline points="22 4 12 14.01 9 11.01"></polyline>
                      </svg>
                    ) : step.status === 'failed' ? (
                      <svg className="step-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="18" y1="6" x2="6" y2="18"></line>
                        <line x1="6" y1="6" x2="18" y2="18"></line>
                      </svg>
                    ) : (
                      step.id
                    )}
                  </div>
                  <div className="step-name">{step.name}</div>
                </div>
              ))}
            </div>
            
            {getStatusMessage()}
          </div>
        </div>

        {/* Token Parameters */}
        {tokenData && (
          <div className="card">
            <h2 className="section-title">Token Details</h2>
            <div className="token-details-grid">
              <div className="token-detail-card">
                <div className="token-detail-label">Token Name</div>
                <div className="token-detail-value">{tokenData.name}</div>
              </div>
              <div className="token-detail-card">
                <div className="token-detail-label">Token Symbol</div>
                <div className="token-detail-value">{tokenData.symbol}</div>
              </div>
              <div className="token-detail-card">
                <div className="token-detail-label">Total Supply</div>
                <div className="token-detail-value">{tokenData.totalSupply.toLocaleString()}</div>
              </div>
              <div className="token-detail-card">
                <div className="token-detail-label">Premint Amount</div>
                <div className="token-detail-value">{tokenData.premintAmount.toLocaleString()}</div>
              </div>
              <div className="token-detail-card">
                <div className="token-detail-label">Base Token</div>
                <div className="token-detail-value">{tokenData.baseToken}</div>
              </div>
              <div className="token-detail-card">
                <div className="token-detail-label">Token Amount</div>
                <div className="token-detail-value">{tokenData.tokenAmount.toLocaleString()}</div>
              </div>
              <div className="token-detail-card">
                <div className="token-detail-label">Base Token Amount</div>
                <div className="token-detail-value">{tokenData.baseTokenAmount.toLocaleString()}</div>
              </div>
              <div className="token-detail-card">
                <div className="token-detail-label">Blockchain</div>
                <div className="token-detail-value">Avalanche</div>
              </div>
            </div>
          </div>
        )}

        {/* Transaction Details */}
        {(txHash || contractAddress || pairAddress) && (
          <div className="card">
            <h2 className="section-title">Transaction Details</h2>
            
            <div className="transaction-details">
              {txHash && (
                <div className="transaction-detail">
                  <div className="transaction-label">Deployment TX:</div>
                  <div className="transaction-value">
                    <a 
                      href={`https://snowtrace.io/tx/${txHash}`} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="transaction-link"
                    >
                      {txHash}
                    </a>
                  </div>
                </div>
              )}

              {contractAddress && (
                <div className="transaction-detail">
                  <div className="transaction-label">Token Address:</div>
                  <div className="transaction-value">
                    <a 
                      href={`https://snowtrace.io/address/${contractAddress}`} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="transaction-link"
                    >
                      {contractAddress}
                    </a>
                  </div>
                </div>
              )}

              {pairAddress && (
                <div className="transaction-detail">
                  <div className="transaction-label">Pair Address:</div>
                  <div className="transaction-value">
                    <a 
                      href={`https://snowtrace.io/address/${pairAddress}`} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="transaction-link"
                    >
                      {pairAddress}
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Success Message */}
        {currentStep === 7 && (
          <div className="card" style={{ textAlign: 'center' }}>
            <svg xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
              <polyline points="22 4 12 14.01 9 11.01"></polyline>
            </svg>
            <h2 style={{ color: '#10b981', marginTop: '1rem' }}>Token Deployment Successful!</h2>
            <p>Your token has been deployed and liquidity has been added to the pool.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default TokenDeployer;