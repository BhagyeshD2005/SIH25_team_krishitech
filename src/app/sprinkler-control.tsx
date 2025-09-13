'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { Power } from 'lucide-react';
import type { SprinklerInstructionsOutput } from '@/ai/flows/get-sprinkler-instructions';

interface SprinklerControlProps {
  instructions: SprinklerInstructionsOutput;
}

export function SprinklerControl({ instructions }: SprinklerControlProps) {
  const [duration, setDuration] = useState(instructions.wateringDuration);
  const [sprinklerOn, setSprinklerOn] = useState(false);

  useEffect(() => {
    setDuration(instructions.wateringDuration);
  }, [instructions]);

  const toggleSprinkler = () => {
    setSprinklerOn(!sprinklerOn);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Frequency</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{instructions.wateringFrequency}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Time of Day</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{instructions.timeOfDay}</p>
          </CardContent>
        </Card>
        <Card>
           <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">System Status</CardTitle>
          </CardHeader>
          <CardContent>
            <p className={`text-2xl font-bold ${sprinklerOn ? 'text-green-500' : 'text-red-500'}`}>
              {sprinklerOn ? 'ON' : 'OFF'}
            </p>
          </CardContent>
        </Card>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Manual Control</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="duration-slider" className="font-medium">
              Watering Duration: <span className="font-bold">{duration} minutes</span>
            </label>
            <Slider
              id="duration-slider"
              min={5}
              max={60}
              step={5}
              value={[duration]}
              onValueChange={(value) => setDuration(value[0])}
            />
          </div>
          <Button onClick={toggleSprinkler} className="w-full">
            <Power className="mr-2 h-4 w-4" />
            {sprinklerOn ? 'Turn Sprinkler Off' : 'Turn Sprinkler On'}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>AI Notes</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">{instructions.notes}</p>
        </CardContent>
      </Card>
    </div>
  );
}
