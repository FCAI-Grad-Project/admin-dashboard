import { useState } from 'react';
import { Card } from '../components/core/Card';
import { Input } from '../components/forms/Input';
import { Button } from '../components/core/Button';
import { Badge } from '../components/core/Badge';
import { login } from '../api/auth';

interface LoginProps {
  onLogin: (token: string) => void;
}

export function Login({ onLogin }: LoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleSubmit() {
    if (!email || !password) {
      setError('Please enter your email and password.');
      return;
    }
    setLoading(true);
    setError(null);
    login(email, password)
      .then(token => onLogin(token))
      .catch(e => {
        setError(e instanceof Error ? e.message : 'Login failed. Check your credentials.');
        setLoading(false);
      });
  }

  return (
    <div className='h-screen'>
      <div className="h-full flex items-center justify-center bg-page">
        <Card padding="lg" className="w-[380px]">
          <div className="text-center mb-7">
            <h1 className="font-bold text-2xl leading-snug text-strong mb-2">FitBite Admin</h1>
            <p className="text-base leading-normal text-muted">Sign in to your admin account</p>
          </div>
          <div className="flex flex-col gap-4">
            <Input
              label="Email"
              type="email"
              placeholder="admin@fitbite.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSubmit()}
              disabled={loading}
            />
            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSubmit()}
              disabled={loading}
            />
            {error && <Badge tone="danger" className="self-start">{error}</Badge>}
            <Button variant="primary" fullWidth disabled={loading} onClick={handleSubmit}>
              {loading ? 'Signing in…' : 'Sign in'}
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
