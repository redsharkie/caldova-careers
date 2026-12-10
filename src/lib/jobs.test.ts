import { describe, it, expect } from 'vitest';
import {
  filterJobs,
  formatPostedDate,
  getDepartments,
  getLocations,
  sortByNewest,
} from './jobs';
import type { Job } from '../types/job';

/** Build a job fixture with a configurable department and location. */
function makeJob(
  slug: string,
  postedDate: string,
  department: string = 'Technology',
  location: string = 'Remote',
): Job {
  return {
    slug,
    title: `Role ${slug}`,
    department,
    location,
    type: 'Full-time',
    remote: true,
    postedDate,
    summary: 'A role.',
  };
}

describe('sortByNewest', () => {
  it('orders jobs by posted date, newest first', () => {
    const jobs = [
      makeJob('a', '2027-01-01'),
      makeJob('b', '2027-03-15'),
      makeJob('c', '2027-02-10'),
    ];
    expect(sortByNewest(jobs).map((j) => j.slug)).toEqual(['b', 'c', 'a']);
  });

  it('does not mutate the input array', () => {
    const jobs = [makeJob('a', '2027-01-01'), makeJob('b', '2027-03-15')];
    const original = jobs.map((j) => j.slug);
    sortByNewest(jobs);
    expect(jobs.map((j) => j.slug)).toEqual(original);
  });
});

describe('formatPostedDate', () => {
  it('formats an ISO date as a readable string', () => {
    expect(formatPostedDate('2027-01-05')).toBe('January 5, 2027');
  });

  it('returns the raw value when the date is unparseable', () => {
    expect(formatPostedDate('not-a-date')).toBe('not-a-date');
  });
});

describe('filter options', () => {
  it('returns unique departments in alphabetical order', () => {
    const jobs = [
      makeJob('a', '2027-01-01', 'Technology'),
      makeJob('b', '2027-01-02', 'Finance'),
      makeJob('c', '2027-01-03', 'Technology'),
    ];

    expect(getDepartments(jobs)).toEqual(['Finance', 'Technology']);
  });

  it('returns unique locations in alphabetical order', () => {
    const jobs = [
      makeJob('a', '2027-01-01', 'Technology', 'Remote'),
      makeJob('b', '2027-01-02', 'Finance', 'Helsinki'),
      makeJob('c', '2027-01-03', 'Technology', 'Remote'),
    ];

    expect(getLocations(jobs)).toEqual(['Helsinki', 'Remote']);
  });
});

describe('filterJobs', () => {
  const jobs = [
    makeJob('frontend', '2027-01-01', 'Technology', 'Remote'),
    makeJob('analyst', '2027-01-02', 'Finance', 'Helsinki'),
    makeJob('platform', '2027-01-03', 'Technology', 'London'),
  ];

  it('filters by department', () => {
    expect(filterJobs(jobs, 'Technology').map((job) => job.slug))
      .toEqual(['frontend', 'platform']);
  });

  it('filters by location', () => {
    expect(filterJobs(jobs, '', 'Helsinki').map((job) => job.slug))
      .toEqual(['analyst']);
  });

  it('combines department and location with AND semantics', () => {
    expect(filterJobs(jobs, 'Technology', 'London').map((job) => job.slug))
      .toEqual(['platform']);
  });

  it('returns an empty array when no jobs match', () => {
    expect(filterJobs(jobs, 'Security', 'Amsterdam')).toEqual([]);
  });

  it('returns the full list for empty filter values', () => {
    expect(filterJobs(jobs, '', '')).toEqual(jobs);
  });
});
