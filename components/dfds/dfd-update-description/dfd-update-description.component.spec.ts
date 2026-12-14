import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DfdUpdateDescriptionComponent } from './dfd-update-description-component';

describe('DfdUpdateDescriptionComponent', () => {
  let component: DfdUpdateDescriptionComponent;
  let fixture: ComponentFixture<DfdUpdateDescriptionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DfdUpdateDescriptionComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DfdUpdateDescriptionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
