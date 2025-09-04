'use client';

import { Card, CardContent } from '@/components/ui/card';
import { howItWorks } from '@/data/landing';

export function HowItWorksSection() {
  return (
    <section className="py-20 bg-white" aria-labelledby="how-title">
      <div className="max-w-6xl mx-auto px-4">
        <div className="text-center mb-16">
          <h2 id="how-title" className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            사용 방법
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            4단계로 간단하게 시작하는 Workeasy
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {howItWorks.map((step, index) => (
            <div key={index} className="relative">
              {/* Connection line for desktop */}
              {index < howItWorks.length - 1 && (
                <div className="hidden lg:block absolute top-16 left-full w-full h-0.5 bg-gradient-to-r from-[#FF6B2C] to-[#15C5B3] transform translate-x-4 z-0" />
              )}
              
              <Card className="relative z-10 text-center hover:shadow-lg transition-shadow duration-300">
                <CardContent className="p-8">
                  <div className="space-y-4">
                    {/* Step number */}
                    <div className="w-12 h-12 bg-gradient-to-br from-[#FF6B2C] to-[#15C5B3] rounded-full flex items-center justify-center mx-auto">
                      <span className="text-white font-bold text-lg">{step.step}</span>
                    </div>
                    
                    {/* Icon */}
                    <div className="text-4xl">{step.icon}</div>
                    
                    {/* Title */}
                    <h3 className="text-xl font-semibold text-gray-900">
                      {step.title}
                    </h3>
                    
                    {/* Description */}
                    <p className="text-gray-600 leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
