import { useState, useEffect } from 'react'
import WalletConnection from '@/components/WalletConnection'
import { Card } from '@/components/ui/card'
import TokenSaleGraph from '@/components/joinpresale/TokenSaleGraph'
import { Github, Twitter, Link as LinkIcon } from 'lucide-react'
import { useEthereumAccount, useTokenBalance } from '@/hooks/useEthereumData'
import { useTokenomics } from '@/hooks/useTokenomics'
import { SALE_TOKEN_ADDRESS } from '@/config/env'
import TokenSaleWizard from '@/components/TokenSaleWizard/TokenSaleWizard'
import { BuyState } from '@/hooks/useBuyTokens'
import { usePresaleRounds } from '@/hooks/usePresaleRounds'
import JoinPresaleNav from '@/components/joinpresale/JoinPresaleNav'
import JoinPresaleCard from '@/components/joinpresale/JoinPresaleCard'
import ProfitCalculator from '@/components/joinpresale/ProfitCalculator'
import MyInvestments from '@/components/joinpresale/MyInvestments'
import VideoGallery from '@/components/joinpresale/VideoGallery'
import LeaderboardHistory from '@/components/joinpresale/LeaderboardHistory'
import TransactionsHistory from '@/components/joinpresale/TransactionsHistory'
import LinksCard from '@/components/joinpresale/LinksCard'
import ProvenanceCard from '@/components/joinpresale/ProvenanceCard'
import { parseNumber, formatNumber, getFontSize } from '@/utils/numbers'
import { differenceInCalendarDays } from 'date-fns'
import { TGE_DATE } from '@/config/presale'
import { usePresaleHistory } from '@/hooks/usePresaleHistory'
import { useMyInvestmentHistory } from '@/hooks/useMyInvestmentHistory'
import type { PresaleHistoryEntry } from '@/schemas/presale'

const videos = [
  'IltQ3LK7-zU'
];

const JoinPresale = () => {
  const { rounds } = usePresaleRounds()
  const priceCurve = rounds.map(r => ({ stage: r.name, price: r.pricePerToken }))
  const communityPrice =
    rounds.find(r => r.name === 'COMMUNITY')?.pricePerToken ??
    priceCurve[priceCurve.length - 1]?.price
  const { address } = useEthereumAccount();
  const { data: tokenBalance } = useTokenBalance(
    SALE_TOKEN_ADDRESS,
    address as `0x${string}` | undefined
  );
  const { data: tokenomicsData } = useTokenomics();
  const tokenData = tokenomicsData?.data?.rows ?? [];
  const activeStage = rounds.find(r => r.isActive)?.name;

  const currentStageIndex = priceCurve.findIndex((p) => p.stage === activeStage) + 1;
  const currentPrice = priceCurve[currentStageIndex - 1]?.price ?? priceCurve[0].price;

  const [selectedRound, setSelectedRound] = useState<string>(activeStage ?? priceCurve[0].stage);
  const selectedPrice = priceCurve.find(p => p.stage === selectedRound)?.price ?? priceCurve[0].price;

  const [activeVideo, setActiveVideo] = useState<string>(videos[0]);

  // Track tokens bought in this session so ROI and balances update immediately
  const [purchasedTokens, setPurchasedTokens] = useState(0);

  const [wizardOpen, setWizardOpen] = useState(false);
  const [wizardState, setWizardState] = useState<BuyState>(BuyState.idle);

  const [usdcAmount, setUsdcAmount] = useState(formatNumber(5000, 0));
  const [tokenAmount, setTokenAmount] = useState(
    formatNumber(5000 / selectedPrice)
  );

  useEffect(() => {
    const usd = parseNumber(usdcAmount);
    setTokenAmount(usd ? formatNumber(usd / selectedPrice) : '');
  }, [selectedPrice]);

  const handleUsdcChange = (value: string) => {
    const numeric = parseNumber(value);
    setUsdcAmount(value ? formatNumber(numeric) : '');
    setTokenAmount(numeric ? formatNumber(numeric / selectedPrice) : '');
  };

  const handleTokenChange = (value: string) => {
    const numeric = parseNumber(value);
    setTokenAmount(value ? formatNumber(numeric) : '');
    setUsdcAmount(numeric ? formatNumber(numeric * selectedPrice) : '');
  };

  const adjustUsd = (delta: number) => {
    const newUsd = Math.max(0, parseNumber(usdcAmount) + delta);
    const formatted = newUsd ? formatNumber(newUsd) : '';
    setUsdcAmount(formatted);
    setTokenAmount(newUsd ? formatNumber(newUsd / selectedPrice) : '');
  };

  const adjustTokens = (deltaUsd: number) => {
    const newTokens = Math.max(0, parseNumber(tokenAmount) + deltaUsd / selectedPrice);
    const formatted = newTokens ? formatNumber(newTokens) : '';
    setTokenAmount(formatted);
    setUsdcAmount(newTokens ? formatNumber(newTokens * selectedPrice) : '');
  };

  const tokensReceived = parseNumber(tokenAmount);

  const walletBalance = parseFloat(tokenBalance ?? '0');
  const totalTokens = walletBalance + purchasedTokens;

  const investedUsd = totalTokens * priceCurve[0].price;
  const currentWorth = totalTokens * communityPrice;
  const roiRate = investedUsd > 0 ? currentWorth / investedUsd : 0;
  const referralEarnings = 0;

  const roundRoi = communityPrice / selectedPrice;
  const calcProfit = tokensReceived
    ? tokensReceived * selectedPrice * roundRoi
    : 0;
  const investmentRound = activeStage ?? rounds[0].name;
  const daysToTge = Math.max(
    differenceInCalendarDays(TGE_DATE, new Date()),
    0
  );
  const tgeUnlock = daysToTge.toString();

  const {
    transactionsHistory,
    leaderboardHistory,
    transactionsLoading,
    leaderboardLoading,
  } = usePresaleHistory();
  const { data: myHistoryData, isLoading: myHistoryLoading } = useMyInvestmentHistory(address);
  const myHistory: PresaleHistoryEntry[] = myHistoryData?.data?.history ?? [];

  const links = [
    { href: 'https://github.com/nextmetalorg', icon: Github, label: 'GitHub' },
    { href: 'https://x.com/nextmetalorg', icon: Twitter, label: 'X' },
    { href: 'https://five-3.gitbook.io/next-metal/', icon: LinkIcon, label: 'Docs' }
  ];

  const handleCalc = () => {
    handleUsdcChange(usdcAmount);
  };

  const handleResetCalc = () => {
    setUsdcAmount(formatNumber(5000, 0));
    setTokenAmount(formatNumber(5000 / selectedPrice));
    setWizardState(BuyState.idle);
  };

  return (
    <div className="min-h-screen bg-cyber-black text-cyber-blue flex flex-col">
      <JoinPresaleNav />
      <div className="cyber-grid fixed inset-0 opacity-20" />
      <main className="flex-1 container mx-auto px-4 py-12">
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            {/* Presale progress and purchase form */}
            <Card className="cyber-panel p-6 space-y-4">
              <JoinPresaleCard />
              <TokenSaleGraph />
              <div className="grid gap-6 sm:grid-cols-2">
                <ProfitCalculator
                  usdcAmount={usdcAmount}
                  tokenAmount={tokenAmount}
                  roundRoi={roundRoi}
                  calcProfit={calcProfit}
                  selectedRound={selectedRound}
                  tokenPrice={selectedPrice}
                  rounds={priceCurve}
                  onRoundChange={setSelectedRound}
                  formatNumber={formatNumber}
                  getFontSize={getFontSize}
                  onUsdChange={handleUsdcChange}
                  onTokenChange={handleTokenChange}
                  onAdjustUsd={adjustUsd}
                  onAdjustTokens={adjustTokens}
                  onReset={handleResetCalc}
                  onBuy={() => setWizardOpen(true)}
                  buyLoading={wizardState !== BuyState.idle}
                />
                <MyInvestments
                  investedUsd={investedUsd}
                  currentWorth={currentWorth}
                  tokenBalance={totalTokens}
                  investmentRound={investmentRound}
                  roiRate={roiRate}
                  tgeUnlock={tgeUnlock}
                  history={myHistory}
                  userAddress={address}
                  formatNumber={formatNumber}
                  getFontSize={getFontSize}
                  loading={myHistoryLoading}
                />
              </div>

              {/* Purchase form */}
              <div className="space-y-2" id="wallet-connection">
                <div className="pt-4">
                  <WalletConnection />
                </div>
              </div>
              <TokenSaleWizard
                roundId={rounds.find(r => r.name === selectedRound)?.id ?? 0}
                usdAmount={parseNumber(usdcAmount) || 0}
                price={selectedPrice}
                open={wizardOpen}
                formatNumber={formatNumber}
                onOpenChange={setWizardOpen}
                onStateChange={setWizardState}
              />
            </Card>
          </div>
          {/* Right sidebar with leaderboard and purchase history */}
          <div className="space-y-6">
            <VideoGallery videos={videos} activeVideo={activeVideo} onSelect={setActiveVideo} />
            <LeaderboardHistory
              leaders={leaderboardHistory}
              formatNumber={formatNumber}
              getFontSize={getFontSize}
              loading={leaderboardLoading}
            />
            <TransactionsHistory
              history={transactionsHistory}
              formatNumber={formatNumber}
              getFontSize={getFontSize}
              loading={transactionsLoading}
            />
            <ProvenanceCard />
            <LinksCard links={links} />
          </div>
        </div>
      </main>
    </div>
  );
};

export default JoinPresale;
