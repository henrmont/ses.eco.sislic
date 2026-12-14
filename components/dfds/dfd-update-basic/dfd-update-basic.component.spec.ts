import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DfdUpdateBasicComponent } from './dfd-update-basic-component';

describe('DfdUpdateBasicComponent', () => {
  let component: DfdUpdateBasicComponent;
  let fixture: ComponentFixture<DfdUpdateBasicComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DfdUpdateBasicComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DfdUpdateBasicComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
