'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { painPoints } from '@/data/landing';

export function PainPointsSection() {
  return (
    <section className="py-20 bg-gray-50" aria-labelledby="pain-title">
      <div className="max-w-6xl mx-auto px-4">
        <div className="text-center mb-16">
          <h2 id="pain-title" className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            문제점 vs 솔루션
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            기존 방식의 문제점을 Workeasy로 해결하세요
          </p>
        </div>

        <div className="space-y-8">
          {painPoints.map((item, index) => (
            <Card key={index} className="overflow-hidden">
              <CardContent className="p-0">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-0">
                  {/* Problem */}
                  <div className="bg-red-50 p-8 border-r border-gray-200">
                    <div className="text-center">
                      <div className="text-4xl mb-4">❌</div>
                      <h3 className="text-lg font-semibold text-red-800 mb-2">문제점</h3>
                      <p className="text-red-700">{item.problem}</p>
                    </div>
                  </div>

                  {/* Solution */}
                  <div className="bg-white p-8 border-r border-gray-200">
                    <div className="text-center">
                      <div className="text-4xl mb-4">✅</div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">솔루션</h3>
                      <p className="text-gray-700">{item.solution}</p>
                    </div>
                  </div>

                  {/* Benefit */}
                  <div className="bg-green-50 p-8">
                    <div className="text-center">
                      <div className="text-4xl mb-4">📈</div>
                      <h3 className="text-lg font-semibold text-green-800 mb-2">효과</h3>
                      <Badge variant="secondary" className="bg-[#C8E651] text-green-800 text-sm">
                        {item.benefit}
                      </Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
