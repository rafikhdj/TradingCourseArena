import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Button } from '../../components/Button';
import { Typography } from '../../components/Typography';
import { recordWorkoutCompletion, type WorkoutLaunch } from '../../services/workouts';

export function WorkoutCompletion({ token, count, onBack }: {
  token: WorkoutLaunch; count: number; onBack: () => void;
}) {
  const [status, setStatus] = useState<'saving' | 'saved' | 'error'>('saving');
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let active = true;
    if (count > 0) {
      recordWorkoutCompletion(token, count).then(
        () => { if (active) setStatus('saved'); },
        () => { if (active) setStatus('error'); },
      );
    }
    return () => { active = false; };
  }, [token, count, retry]);

  return <View style={{gap: 8}}>
    {count === 0 && <Typography variant="body">No answers submitted. No progress recorded.</Typography>}
    {count > 0 && status === 'error' && <>
      <Typography variant="body">Unable to save workout progress.</Typography>
      <Button title="Retry saving progress" onPress={() => {setStatus('saving'); setRetry(n => n + 1);}} />
    </>}
    <Button title="Back to workout" disabled={count > 0 && status !== 'saved'} onPress={onBack} />
  </View>;
}
