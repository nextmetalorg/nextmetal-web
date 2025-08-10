
import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import Web3AuthButton from './Web3AuthButton';
import {
  signInSchema,
  signUpSchema,
  PASSWORD_MIN_LENGTH,
  NICKNAME_MIN_LENGTH,
  PASSWORD_NUMBER_REGEX,
  PASSWORD_SYMBOL_REGEX,

} from '@/schemas/auth';
import { Check, X } from 'lucide-react';

const ValidationHint = ({
  valid,
  message,
}: {
  valid: boolean;
  message: string;
}) => (
  <p
    className={`mt-2 flex items-center text-xs font-mono ${
      valid ? 'text-green-500' : 'text-cyber-red'
    }`}
  >
    {valid ? (
      <Check className="w-4 h-4 mr-1" />
    ) : (
      <X className="w-4 h-4 mr-1" />
    )}
    {message}
  </p>
);

const AuthForm = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nickname, setNickname] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{
    email?: string;
    password?: string;
    nickname?: string;
    referralCode?: string;
  }>({});
  
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const { login, register } = useAuth();

  const isPasswordValid = password.length >= PASSWORD_MIN_LENGTH;
  const hasPasswordNumber = PASSWORD_NUMBER_REGEX.test(password);
  const hasPasswordSymbol = PASSWORD_SYMBOL_REGEX.test(password);

  const isNicknameValid = nickname.trim().length >= NICKNAME_MIN_LENGTH;

  // Get the page user was trying to access before being redirected to auth
  const from = location.state?.from?.pathname || '/dashboard';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});

    try {
      let result;
      if (isLogin) {
        const parsed = signInSchema.safeParse({ email, password });
        if (!parsed.success) {
          const fieldErrors = parsed.error.flatten().fieldErrors;
          setErrors({
            email: fieldErrors.email?.[0],
            password: fieldErrors.password?.[0],
          });
          setLoading(false);
          return;
        }
        result = await login(parsed.data.email, parsed.data.password);
      } else {
        const parsed = signUpSchema.safeParse({
          email,
          password,
          nickname,
          referralCode,
        });
        if (!parsed.success) {
          const fieldErrors = parsed.error.flatten().fieldErrors;
          setErrors({
            email: fieldErrors.email?.[0],
            password: fieldErrors.password?.[0],
            nickname: fieldErrors.nickname?.[0],
            referralCode: fieldErrors.referralCode?.[0],
          });
          setLoading(false);
          return;
        }
        const {
          email: validEmail,
          password: validPassword,
          nickname: validNickname,
          referralCode: validReferral,
        } = parsed.data;
        result = await register(
          validEmail,
          validPassword,
          validNickname,
          validReferral,
        );
      }

      if (result.error) {
        toast({
          title: "Authentication Error",
          description: result.error,
          variant: "destructive",
        });
      } else {
        toast({
          title: "Success",
          description: isLogin ? "Logged in successfully!" : "Account created successfully!",
        });
        // Redirect to the page they were trying to access, or dashboard
        navigate(from, { replace: true });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cyber-black flex items-center justify-center p-4">
      {/* Background effects */}
      <div className="fixed inset-0 opacity-20" style={{
        backgroundImage: `
          linear-gradient(rgba(0, 255, 255, 0.1) 1px, transparent 1px),
          linear-gradient(90deg, rgba(0, 255, 255, 0.1) 1px, transparent 1px)
        `,
        backgroundSize: '100px 100px'
      }} />
      <div className="fixed inset-0 bg-gradient-radial from-cyber-blue/5 via-transparent to-cyber-yellow/5" />

      <Card className="w-full max-w-md bg-cyber-dark/90 border-cyber-blue/30 backdrop-blur-sm">
        <div className="p-8">
          <div className="text-center mb-8">
            <h1 className="text-2xl font-cyber text-cyber-yellow mb-2">
              NEXTMETAL.AUTH
            </h1>
            <p className="text-sm text-cyber-blue/70 font-mono">
              NEXT-GENERATION UNSTOPPABLE CLOUD
            </p>
          </div>

          <Tabs defaultValue="email" className="w-full">
            <TabsList className="grid w-full grid-cols-2 bg-cyber-dark/50 border-cyber-blue/30">
              <TabsTrigger value="email" className="font-mono text-xs data-[state=active]:bg-cyber-blue data-[state=active]:text-cyber-dark">
                EMAIL.AUTH
              </TabsTrigger>
              {/* <TabsTrigger value="web3" className="font-mono text-xs data-[state=active]:bg-cyber-blue data-[state=active]:text-cyber-dark">
                WALLET.AUTH
              </TabsTrigger> */}
            </TabsList>

            <TabsContent value="email" className="mt-6">
              <form onSubmit={handleSubmit} className="space-y-6">
                {!isLogin && (
                  <div>
                    <label className="block text-sm font-mono text-cyber-blue mb-2">
                      NICKNAME
                    </label>
                    <Input
                      type="text"
                      value={nickname}
                      onChange={(e) => {
                        setNickname(e.target.value);
                        setErrors((prev) => ({ ...prev, nickname: undefined }));
                      }}
                      className="bg-cyber-dark/50 border-cyber-blue/30 text-cyber-blue"
                      placeholder="Your nickname"
                      required
                    />
                    <ValidationHint
                      valid={isNicknameValid}
                      message={`Nickname must be at least ${NICKNAME_MIN_LENGTH} characters`}
                    />
                  </div>
                )}

                <div>
                  <label className="block text-sm font-mono text-cyber-blue mb-2">
                    EMAIL.ADDRESS
                  </label>
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setErrors((prev) => ({ ...prev, email: undefined }));
                    }}
                    className="bg-cyber-dark/50 border-cyber-blue/30 text-cyber-blue"
                    required
                  />
                  {errors.email && (
                    <p className="mt-2 text-sm text-red-500 font-mono">{errors.email}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-mono text-cyber-blue mb-2">
                    PASSWORD.KEY
                  </label>
                  <Input
                    type="password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setErrors((prev) => ({ ...prev, password: undefined }));
                    }}
                    className="bg-cyber-dark/50 border-cyber-blue/30 text-cyber-blue"
                    required
                  />
                  {isLogin ? (
                    errors.password && (
                      <p className="mt-2 text-sm text-red-500 font-mono">
                        {errors.password}
                      </p>
                    )
                  ) : (
                    <div>
                      <ValidationHint
                        valid={isPasswordValid}
                        message={`Password must be at least ${PASSWORD_MIN_LENGTH} characters`}
                      />
                      <ValidationHint
                        valid={hasPasswordNumber}
                        message="Password must contain at least one number"
                      />
                      <ValidationHint
                        valid={hasPasswordSymbol}
                        message="Password must contain at least one symbol"
                      />
                    </div>
                  )}
                </div>

                {!isLogin && (
                  <div>
                    <label className="block text-sm font-mono text-cyber-blue mb-2">
                      REFERRAL.CODE
                    </label>
                    <Input
                      type="text"
                      value={referralCode}
                      onChange={(e) => {
                        setReferralCode(e.target.value);
                        setErrors((prev) => ({ ...prev, referralCode: undefined }));
                      }}
                      className="bg-cyber-dark/50 border-cyber-blue/30 text-cyber-blue"
                      placeholder="Enter referral code (optional)"
                    />
                    {errors.referralCode && (
                      <p className="mt-2 text-sm text-red-500 font-mono">{errors.referralCode}</p>
                    )}
                  </div>
                )}

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-cyber-blue hover:bg-cyber-blue/80 text-cyber-dark font-mono"
                >
                  {loading ? 'PROCESSING...' : (isLogin ? 'LOGIN.EXECUTE' : 'REGISTER.EXECUTE')}
                </Button>
              </form>

              <div className="mt-6 text-center">
                <button
                  type="button"
                  onClick={() => {
                    setIsLogin(!isLogin);
                    setErrors({});
                  }}
                  className="text-sm text-cyber-blue/70 hover:text-cyber-blue font-mono"
                >
                  {isLogin ? 'NEW.USER? REGISTER.HERE' : 'EXISTING.USER? LOGIN.HERE'}
                </button>
              </div>
            </TabsContent>

            {/* <TabsContent value="web3" className="mt-6">
              <div className="space-y-4">
                <p className="text-sm font-mono text-cyber-blue/70 text-center">
                  Connect your wallet to authenticate with Web3
                </p>
                <Web3AuthButton />
              </div>
            </TabsContent> */}
          </Tabs>
        </div>
      </Card>
    </div>
  );
};

export default AuthForm;
