import { TestBed } from '@angular/core/testing';

import { PersonalSettingsService } from './personal-settings.service';

describe('PersonalSettingsService', () => {
  let service: PersonalSettingsService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PersonalSettingsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
