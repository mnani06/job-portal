import React from 'react'
import { jobSeekerFeatures, employerFeatures } from '../../../utils/data';

const Features = () => {
  return (
    <section className="py-20 bg-white relative overflow-hidden">
      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center mb-16">
          <h2 className='text-4xl md:text-5xl font-bold text-gray-900 mb-6'>
            Features that Empower Your Career
          </h2>
          <p>Discover the features that will take your career to the next level</p>
        </div>

        <div className="grid md:grid-cols-2 gap-16 lg:gap-24">{/* Job Seeker Features */}
          <div>
            <div className="text-center mb-12">
              <h3 className='text-3xl font-bold text-gray-900 md-4'>For Job Seekers</h3>
            </div>

            <div className='space-y-8'>{jobSeekerFeatures.map((feature, index) => (
              <div key={index} className="group flex items-start space-x-4 p-6 rounded-2xl hover:bg-blue-50 transition-all duration-300 cursor-pointer">
                <div className="flex-shrink:0 w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center group-hover:bg-blue-200 transition-colours">
                  <feature.icon className='w-6 h-6 text-blue-600'/>
                </div>
                <div>
                  <h4 className='text-xl font-semibold text-gray-900 mb-2'>{feature.title}</h4>
                  <p className='text-gray-600 leading-relaxed'>{feature.description}</p>
                </div>
              </div>
              ))}
            </div>
          </div>

          {/* Employer Features */}
          <div>
            <div className="text-center mb-12">
              <h3 className='text-3xl font-bold text-gray-900 mb-4'>For Employers</h3>
            </div>

            <div className='space-y-8'>{employerFeatures.map((feature, index) => (
              <div key={index} className="group flex items-start space-x-8 p-6 rounded-2xl hover:bg-purple-50 transition-all duration-300 cursor-pointer">
                <div className='flex-shrink:0 w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center group-hover:bg-purple-200 transition-colours'>
                  <feature.icon className='w-6 h-6 text-purple-600'/>
                </div>
                <div>
                  <h4 className='text-xl font-semibold text-gray-900 mb-2'>{feature.title}</h4>
                  <p className='text-gray-600 leading-relaxed'>{feature.description}</p>
                </div>
              </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Features
